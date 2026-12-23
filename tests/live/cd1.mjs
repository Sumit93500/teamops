// usage: node cd1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// CD1: calendar, directory, org chart, search with scope, reports engine (docs/calendar-directory-reports.md).
//   P  no new permission (160 in 58 modules); the audit kind calendar-setting-changed
//   C  the calendar: who sees what (self, manager and HR with types; a teammate only "Away"; nobody else anything), pending and rejected only for
//      their owner and approvers, trips and visits without purpose or site for teammates, holidays, the week off by region, the birthday switch
//   D  the directory: the fixed fields, no personal detail, active people only (HR may include inactive), links only where the profile may open,
//      HR-only filters and CSV, sort and search
//   O  the org chart: roots, counts, the way to a person, "my line", a manager loop (no hang), the 12-level cap, an inactive manager
//   S  search: each group built from what the person may see; recent searches one list per person, last 5, cleared by the person
//   R  reports: listed and run only by permission, a manager's scope, filters checked, the CSV columns in order, saved filters per person,
//      reads write nothing
// The clock is a fixed instant (Fri 11 Dec 2026, 18:00 UTC), the same date in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
NOW = RealDate.UTC(2026, 11, 11, 18, 0);

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const LV = await import("./js/data/leave-store.js");
const TR = await import("./js/data/travel.js");
const VS = await import("./js/data/visits-store.js");
const LT = await import("./js/data/letters.js");
const OF = await import("./js/data/offices-store.js");
const RS = await import("./js/data/region-settings.js");
const CA = await import("./js/data/calendar.js");
const DI = await import("./js/data/directory.js");
const OC = await import("./js/data/org-chart.js");
const SD = await import("./js/data/search-data.js");
const RP = await import("./js/data/reports.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", DIVYA = "EMP-1061", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const snapshot = () => j([...mem.entries()].sort());
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const FROM = "2026-12-01", TO = "2026-12-31";
const items = (viewer, o = {}) => CA.calendarItems(viewer, FROM, TO, o) ?? [];
const of = (list, who) => list.filter((i) => i.userId === who);

// ---------- fixtures ----------
const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
const leave = (id, type, from, to, reason = "Family event") => must(LV.applyLeave(id, { type, from, to, reason, duration: "full" }), `leave ${id}`);
const rl = leave(ROHAN, "casual", "2026-12-14", "2026-12-15");                       // Rohan: approved casual leave 14 and 15 Dec
must(LV.decideLeave(rl.id, SNEHA, "emp", "approve"), "approve rl");
must(LV.decideLeave(rl.id, PRIYA, "hr", "approve"), "approve rl (HR)");   // manager, then HR
const rp = leave(ROHAN, "sick", "2026-12-16", "2026-12-16", "Medical appointment");   // Rohan: pending sick leave 16 Dec
const rr = leave(ROHAN, "earned", "2026-12-17", "2026-12-17", "Personal trip");        // Rohan: rejected earned leave 17 Dec
must(LV.decideLeave(rr.id, SNEHA, "emp", "reject", "Team is short that day"), "reject rr");
const rw = leave(ROHAN, "wfh", "2026-12-18", "2026-12-18", "Plumber visit");           // Rohan: approved work from home 18 Dec
must(LV.decideLeave(rw.id, SNEHA, "emp", "approve"), "approve rw");
must(LV.decideLeave(rw.id, PRIYA, "hr", "approve"), "approve rw (HR)");
const trip = must(TR.requestTrip(ROHAN, { purpose: "Client audit in Pune", from: "Gurugram", to: "Pune", start: "2026-12-21", end: "2026-12-22", mode: "train", lines: { travel: 3000, stay: 4000, allowance: 1500 } }, "2026-12-11"), "trip");
must(TR.decideTrip(trip.id, SNEHA, "approve", "", "2026-12-11"), "approve trip");
const trip2 = must(TR.requestTrip(ROHAN, { purpose: "Workshop in Delhi", from: "Gurugram", to: "Delhi", start: "2026-12-28", end: "2026-12-28", mode: "train", lines: { travel: 800 } }, "2026-12-11"), "trip2");   // pending
const vbox = VS.readBox();
vbox.visits.push({ id: "VS-1", personId: ROHAN, kind: "client", siteName: "Acme Corp, Noida", address: "Sector 62", purpose: "Demo", fromDate: "2026-12-23", toDate: "2026-12-23", dates: ["2026-12-23"], status: "approved", days: {}, history: [] });
vbox.visits.push({ id: "VS-2", personId: ROHAN, kind: "client", siteName: "Globex, Gurgaon", address: "Cyber City", purpose: "Review", fromDate: "2026-12-24", toDate: "2026-12-24", dates: ["2026-12-24"], status: "pending", days: {}, history: [] });
VS.writeBox(vbox);
must(S.updateUser(AARAV, ROHAN, { dob: "14 Dec 1994" }), "dob");
const rohanRec = S.getUser(ROHAN);
must(S.updateOwnContact(ARJUN, ARJUN, { phone: "+91 90000 11111", personalEmail: "arjun.private@gmail.com", address: "12 Hidden Lane, Delhi 110001", city: "Delhi" }), "own contact");
const NEWBIE = must(S.addUser(AARAV, { name: "Neha Verma", email: "neha.verma@northwind.com", department: "SAL", designation: "Sales Executive", role: "emp", dateOfJoining: "3 Dec 2026", employmentType: "Contract" }), "newbie").id;

// ---------- P ----------
section("P  no new permission; the audit kind");
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "still 173 permissions in 67 modules: Admin 168, HR 102, Finance 76, Employee 43, IT 58", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j(counts));
check("P2", "the audit kind calendar-setting-changed exists with a label", AU.AUDIT_KINDS.includes("calendar-setting-changed") && AU.AUDIT_LABEL["calendar-setting-changed"] === "Calendar setting changed");

// ---------- C ----------
section("C  the calendar (data/calendar.js)");
const scopesOf = (id) => CA.calendarScopes(id).map((s) => s.id);
check("C1", "scopes: an employee has My team and My department; a manager the same; HR and the Admin also Everyone; an unknown person none", j(scopesOf(ARJUN)) === j(["team", "department"]) && j(scopesOf(SNEHA)) === j(["team", "department"]) && j(scopesOf(PRIYA)) === j(["team", "department", "everyone"]) && j(scopesOf(AARAV)) === j(["team", "department", "everyone"]) && scopesOf("EMP-9999").length === 0);
const arjun = items(ARJUN), sneha = items(SNEHA), priya = items(PRIYA, { scope: "everyone" }), rohan = items(ROHAN);
const leaveOf = (list) => of(list, ROHAN).filter((i) => i.layer === "leave");
check("C2", "a teammate (Arjun, the same manager) sees Rohan's approved leave only as Away, on the two days, with no type and no detail", j(leaveOf(arjun).map((i) => [i.date, i.title, i.detail, i.status])) === j([["2026-12-14", "Away", "", "approved"], ["2026-12-15", "Away", "", "approved"]]));
check("C3", "nothing of Rohan's leave type or reason reaches a teammate anywhere in the items", !/casual|sick|earned|unpaid|Medical|Family|Personal|Plumber/i.test(j(arjun)), j(arjun).match(/casual|sick|earned|Medical|Family/i)?.[0]);
check("C4", "Rohan's manager (Sneha) sees the type: Casual leave, 14 and 15 Dec", j(leaveOf(sneha).filter((i) => i.status === "approved").map((i) => [i.date, i.title])) === j([["2026-12-14", "Casual leave"], ["2026-12-15", "Casual leave"], ["2026-12-18", "Work from home"]]));
check("C5", "HR (Everyone) sees the type too", leaveOf(priya).some((i) => i.title === "Casual leave" && i.date === "2026-12-14"));
check("C6", "Rohan sees his own approved leave with the type, his pending request (Pending) and his rejected one (Rejected)", j(leaveOf(rohan).map((i) => [i.date, i.title, i.status])) === j([["2026-12-14", "Casual leave", "approved"], ["2026-12-15", "Casual leave", "approved"], ["2026-12-16", "Sick leave", "pending"], ["2026-12-17", "Earned leave", "rejected"], ["2026-12-18", "Work from home", "approved"]]));
check("C7", "a pending request is shown to a colleague NOT: Arjun never sees 16 Dec, nor the rejected 17 Dec", !leaveOf(arjun).some((i) => i.date === "2026-12-16" || i.date === "2026-12-17"));
check("C8", "the person's manager sees the pending and the rejected request (an approver)", leaveOf(sneha).some((i) => i.date === "2026-12-16" && i.status === "pending") && leaveOf(sneha).some((i) => i.date === "2026-12-17" && i.status === "rejected"));
check("C9", "work from home is hidden from a colleague, shown to the manager and the person", !leaveOf(arjun).some((i) => i.date === "2026-12-18") && leaveOf(sneha).some((i) => i.date === "2026-12-18") && leaveOf(rohan).some((i) => i.date === "2026-12-18"));
const ananya = items(ANANYA), ananyaAll = items(ANANYA, { scope: "everyone" });
check("C10", "someone outside the team (Ananya, Sales) sees none of Rohan's items; asking for Everyone without the right falls back to My team", of(ananya, ROHAN).length === 0 && of(ananyaAll, ROHAN).length === 0 && j(ananya) === j(ananyaAll));
const tripOf = (list) => of(list, ROHAN).filter((i) => i.layer === "trip");
check("C11", "a teammate sees the approved trip as \"On a trip\" with no city and no purpose; the manager sees Trip to Pune and the purpose", tripOf(arjun).length === 2 && tripOf(arjun).every((i) => i.title === "On a trip" && i.detail === "") && !/Pune|Delhi|audit|Workshop/.test(j(arjun)) && tripOf(sneha).some((i) => i.title === "Trip to Pune" && i.detail === "Client audit in Pune" && i.status === "approved"));
check("C12", "a pending trip (Delhi, 28 Dec) shows only to Rohan and his approver, flagged Pending", tripOf(rohan).some((i) => i.date === "2026-12-28" && i.status === "pending") && tripOf(sneha).some((i) => i.date === "2026-12-28" && i.status === "pending") && !tripOf(arjun).some((i) => i.date === "2026-12-28"));
const visitOf = (list) => of(list, ROHAN).filter((i) => i.layer === "visit");
check("C13", "a visit: a teammate sees Out of office and no site; the manager sees Client visit and the site; the pending visit is only for Rohan and his approver", j(visitOf(arjun).map((i) => [i.date, i.title, i.detail])) === j([["2026-12-23", "Out of office", ""]]) && visitOf(sneha).some((i) => i.title === "Client visit" && i.detail === "Acme Corp, Noida") && visitOf(sneha).some((i) => i.date === "2026-12-24" && i.status === "pending") && !/Acme|Globex/.test(j(arjun)));
const holidays = arjun.filter((i) => i.layer === "holiday");
check("C14", "holidays are for everyone: Christmas (optional) on 25 Dec, even for someone outside the team", j(holidays.map((i) => [i.date, i.title, i.detail])) === j([["2026-12-25", "Christmas", "Optional holiday"]]) && ananya.some((i) => i.layer === "holiday"));
check("C15", "the week off by region: Sundays (India rules) on 6, 13, 20 and 27 Dec, no person attached", j(arjun.filter((i) => i.layer === "weekoff").map((i) => [i.date, i.userId, i.detail])) === j([["2026-12-06", null, "India rules"], ["2026-12-13", null, "India rules"], ["2026-12-20", null, "India rules"], ["2026-12-27", null, "India rules"]]));
check("C16", "birthdays and anniversaries are OFF by default: none shows to anyone", CA.calendarSettings().showBirthdays === false && ![arjun, sneha, priya, rohan].some((l) => l.some((i) => i.layer === "birthday")));
const asEmployee = CA.setShowBirthdays(ARJUN, true), asFinance = CA.setShowBirthdays(KABIR, true);
check("C17", "an employee and Finance can't change the company switch; nothing is stored", !asEmployee.ok && !asFinance.ok && box("calendar-settings") === null && CA.mayChangeCalendar(PRIYA) && CA.mayChangeCalendar(AARAV) && !CA.mayChangeCalendar(ARJUN));
const on = CA.setShowBirthdays(PRIYA, true);
const arjunOn = items(ARJUN), bday = of(arjunOn, ROHAN).filter((i) => i.layer === "birthday");
check("C18", "HR turns it on (audited): a teammate sees Rohan's birthday on 14 Dec and his work anniversary, never a year of birth or an age", on.ok && CA.calendarSettings().showBirthdays && AU.AUDIT_KINDS.length > 0 && (box("audit-trail")?.events ?? []).some((e) => e.kind === "calendar-setting-changed") && bday.some((i) => i.title === "Birthday" && i.date === "2026-12-14") && !/1994|age/i.test(j(bday)), j(bday));
check("C19", "turned on, the layers can still be left out; turned off again they vanish", items(ARJUN, { layers: ["leave"] }).every((i) => i.layer === "leave") && CA.setShowBirthdays(PRIYA, false).ok && !items(ARJUN).some((i) => i.layer === "birthday") && CA.setShowBirthdays(PRIYA, false).ok);
check("C20", "inactive people are not on the calendar (Divya)", !items(PRIYA, { scope: "everyone" }).some((i) => i.userId === DIVYA) && !CA.calendarPeople(PRIYA, "everyone").some((u) => u.id === DIVYA));
check("C21", "a bad range, a range over 62 days or an unknown person gives nothing", CA.calendarItems(ARJUN, "2026-12-31", "2026-12-01") === null && CA.calendarItems(ARJUN, "2026-01-01", "2026-12-31") === null && CA.calendarItems("EMP-9999", FROM, TO) === null && CA.calendarItems(ARJUN, "2026-13-01", TO) === null);
const before = snapshot(); items(PRIYA, { scope: "everyone" }); CA.calendarPeople(ARJUN); CA.calendarSettings();
check("C22", "reading the calendar writes nothing", snapshot() === before);

// ---------- D ----------
section("D  the directory (data/directory.js)");
const ALLOWED = ["id", "name", "designation", "department", "departmentCode", "office", "manager", "managerId", "email", "workPhone" /* OX1 (behaviour; set by HR, not the personal phone) */, "linkable"];
const dArjun = DI.directoryRows(ARJUN), dPriya = DI.directoryRows(PRIYA, { includeInactive: true });
check("D1", "a row holds only the fixed fields (an employee), plus employment type and status for HR", dArjun.every((r) => Object.keys(r).every((k) => ALLOWED.includes(k))) && dPriya.every((r) => Object.keys(r).every((k) => [...ALLOWED, "employmentType", "status"].includes(k))), j(Object.keys(dArjun[0])));
const personal = ["+91 90000 11111", "arjun.private@gmail.com", "12 Hidden Lane", "110001", "1994", "aadhaar", "ifsc", "pan"];
check("D2", "no personal detail anywhere in what the directory returns for anyone: personal phone and email, address, date of birth", ![dArjun, dPriya, DI.directoryRows(SNEHA), DI.directoryRows(KABIR)].some((rows) => personal.some((p) => j(rows).toLowerCase().includes(p.toLowerCase()))), personal.find((p) => j(dPriya).toLowerCase().includes(p.toLowerCase())));
check("D3", "an employee sees active people only: Divya (inactive) is absent, and asking for inactive changes nothing", !dArjun.some((r) => r.id === DIVYA) && j(DI.directoryRows(ARJUN, { includeInactive: true })) === j(dArjun) && !DI.mayIncludeInactive(ARJUN));
check("D4", "HR and the Admin may include inactive people (Divya appears, status Inactive); without the flag they don't", dPriya.some((r) => r.id === DIVYA && r.status === "inactive") && !DI.directoryRows(PRIYA).some((r) => r.id === DIVYA) && DI.directoryRows(AARAV, { includeInactive: true }).some((r) => r.id === DIVYA) && !DI.directoryRows(SNEHA, { includeInactive: true }).some((r) => r.id === DIVYA));
const emp = DI.directoryRows(ARJUN, { employmentType: "Contract" });
check("D5", "employment type is an HR filter: ignored for an employee (all rows), applied for HR (only Neha)", emp.length === dArjun.length && !("employmentType" in emp[0]) && j(DI.directoryRows(PRIYA, { employmentType: "Contract" }).map((r) => r.id)) === j([NEWBIE]) && DI.directoryChoices(ARJUN).employmentTypes.length === 0 && DI.directoryChoices(PRIYA).employmentTypes.length === 3);
const row = (rows, id) => rows.find((r) => r.id === id);
check("D6", "a row: Rohan's designation, department, office, manager and work email", j([row(dArjun, ROHAN).designation, row(dArjun, ROHAN).department, row(dArjun, ROHAN).office, row(dArjun, ROHAN).manager, row(dArjun, ROHAN).managerId, row(dArjun, ROHAN).email]) === j(["Senior Software Engineer", "Engineering", "Head office", "Sneha Rao", SNEHA, "rohan.gupta@northwind.com"]), j(row(dArjun, ROHAN)));
check("D7", "profile links only where the viewer may open the profile: HR yes; a manager only direct reports; an employee none", dPriya.filter((r) => r.status !== "inactive" || true).every((r) => r.linkable) && DI.directoryRows(SNEHA).filter((r) => r.linkable).map((r) => r.id).sort().join() === [ROHAN, ARJUN].sort().join() && dArjun.every((r) => !r.linkable));
check("D8", "search, filters and sort: name and role words, department, office, designation; sort by name ascending and descending", DI.directoryRows(ARJUN, { q: "rohan" }).length === 1 && DI.directoryRows(ARJUN, { q: "engineering" }).length === 4 && DI.directoryRows(ARJUN, { department: "SAL" }).map((r) => r.id).sort().join() === [ANANYA, NEWBIE].sort().join() && DI.directoryRows(ARJUN, { office: "Head office" }).length === dArjun.length && DI.directoryRows(ARJUN, { designation: "Team Lead" }).length === 1 && DI.directoryRows(ARJUN, { sort: "name", dir: "desc" })[0].name === [...dArjun].sort((a, b) => b.name.localeCompare(a.name))[0].name && dArjun[0].name === [...dArjun].map((r) => r.name).sort((a, b) => a.localeCompare(b))[0]);
check("D9", "CSV is for HR and the Admin only; the columns follow the table's order", !DI.mayExportDirectory(ARJUN) && !DI.directoryCsv(ARJUN).ok && !DI.directoryCsv(SNEHA).ok && !DI.directoryCsv(KABIR).ok && DI.directoryCsv(PRIYA).ok && DI.directoryCsv(AARAV).ok && DI.directoryCsv(PRIYA).text.split("\r\n")[0] === "﻿Name,Designation,Department,Office,Reports to,Work email,Work phone,Employment type,Status" /* OX1 (behaviour; the Work phone column) */, DI.directoryCsv(PRIYA).text.split("\r\n")[0]);
check("D10", "the CSV holds the same people as the table and no personal detail", DI.directoryCsv(PRIYA, { includeInactive: true }).count === dPriya.length && !personal.some((p) => DI.directoryCsv(PRIYA, { includeInactive: true }).text.toLowerCase().includes(p.toLowerCase())));
check("D11", "an unknown or inactive viewer gets nothing", DI.directoryRows("EMP-9999") === null && DI.directoryRows(DIVYA) === null);

// ---------- O ----------
section("O  the org chart (data/org-chart.js)");
const tree = OC.orgChart();
check("O1", "roots are people with no manager on record (Aarav, Ananya, Sneha whose manager is not a user, Vikram, the new hire); the total is every active person", tree.total === S.getAllUsers().filter((u) => u.status !== "inactive").length && tree.roots.every((r) => r.level === 1) && tree.byId.size === tree.total, j(tree.roots.map((r) => r.name)));
check("O2", "a node holds name, designation, department, level, loop and a count of direct reports; nothing else", Object.keys(tree.byId.get(SNEHA)).sort().join() === "count,department,designation,id,level,loop,name,reports" && tree.byId.get(SNEHA).count === 2 && tree.byId.get(ROHAN).count === 0);
check("O3", "the way to a person (root first) and \"my line\": me, everyone above me and everyone under me", j(OC.orgPathTo(ARJUN).slice(-2)) === j([SNEHA, ARJUN]) && OC.orgLineOf(SNEHA).has(ROHAN) && OC.orgLineOf(SNEHA).has(ARJUN) && OC.orgLineOf(SNEHA).has(SNEHA) && !OC.orgLineOf(SNEHA).has(KABIR) && OC.orgLineOf(ARJUN).has(SNEHA) && !OC.orgLineOf(ARJUN).has(ROHAN));
check("O4", "an inactive manager makes the report a root (and the manager is not on the chart)", (() => { const mg = must(S.addUser(AARAV, { name: "Manu Boss", email: "manu.boss@northwind.com", department: "OPS", designation: "Store Keeper", role: "emp", dateOfJoining: "3 Dec 2026" }), "mgr").id; must(S.updateUser(AARAV, NEWBIE, { reportingManagerId: mg }), "under mgr"); const under = OC.orgChart().byId.get(mg).reports.some((r) => r.id === NEWBIE); must(S.deactivateUser(AARAV, mg, "9 Dec 2026"), "leave mgr"); const t = OC.orgChart(); return under && t.roots.some((r) => r.id === NEWBIE) && !t.byId.has(mg); })());
// a loop: Sneha reports to Arjun, who reports to Sneha
must(S.updateUser(AARAV, SNEHA, { reportingManagerId: ARJUN }), "loop");
const t0 = RealDate.now();
const loop = OC.orgChart();
check("O5", "a manager loop (Sneha under Arjun under Sneha) does not hang: everyone is placed once, the loop is flagged on its break point", RealDate.now() - t0 < 2000 && loop.byId.size === loop.total && loop.roots.some((r) => r.loop) && OC.orgPathTo(ROHAN).length > 0 && new Set(OC.orgPathTo(ROHAN)).size === OC.orgPathTo(ROHAN).length);
must(S.updateUser(AARAV, SNEHA, { reportingManagerId: AARAV }), "unloop");
// a chain deeper than 12
let prev = AARAV; const chain = [];
for (let i = 1; i <= 14; i++) { const id = must(S.addUser(AARAV, { name: `Chain ${String(i).padStart(2, "0")}`, email: `chain${i}@northwind.com`, department: "OPS", designation: "Store Keeper", role: "emp", dateOfJoining: "3 Dec 2026", reportingManagerId: prev }), `chain ${i}`).id; chain.push(id); prev = id; }
const deep = OC.orgChart();
const levels = Math.max(...[...deep.byId.values()].map((n) => n.level));
check("O6", "the chart is at most 12 levels; the people deeper than that are counted, not drawn", levels === 12 && deep.hidden > 0 && deep.byId.size + deep.hidden === deep.total, `levels ${levels} hidden ${deep.hidden}`);
const before2 = snapshot(); OC.orgChart(); OC.orgPathTo(ARJUN); OC.orgLineOf(ARJUN);
check("O7", "reading the org chart writes nothing", snapshot() === before2);

// ---------- S ----------
section("S  search with scope (data/search-data.js)");
const sp = (v, q) => SD.searchPeople(v, q);
check("S1", "People: the directory's fields only (name, role, department); an employee finds Rohan by role words; no link to a profile they may not open (it goes to the directory)", j(sp(ARJUN, "senior").map((r) => [r.label, r.meta, r.page, r.q])) === j([["Rohan Gupta", "Senior Software Engineer · Engineering", "users/directory.html", "Rohan Gupta"]]), j(sp(ARJUN, "senior")));
check("S2", "People: HR's result links to the profile; the manager's link only for a direct report", sp(PRIYA, "rohan")[0].page === "users/user-profile.html" && sp(PRIYA, "rohan")[0].id === ROHAN && sp(SNEHA, "rohan")[0].page === "users/user-profile.html" && sp(SNEHA, "aarav")[0].page === "users/directory.html");
check("S3", "People never include an inactive person or a personal detail; a search by a personal value finds nobody", sp(ARJUN, "divya").length === 0 && sp(ARJUN, "arjun.private").length === 0 && sp(ARJUN, "hidden lane").length === 0 && sp(ARJUN, "+91 90000").length === 0);
check("S4", "Employees: only HR and the Admin (users:view), anyone on record by name, id or email, inactive too; an employee and a manager get none", SD.searchEmployees(PRIYA, "divya").length === 1 && SD.searchEmployees(PRIYA, "emp-1061")[0].meta === "EMP-1061, inactive" && SD.searchEmployees(AARAV, "divya").length === 1 && SD.searchEmployees(ARJUN, "divya").length === 0 && SD.searchEmployees(SNEHA, "divya").length === 0 && SD.searchEmployees(KABIR, "divya").length === 0);
const ltr = must(LT.issueLetter(PRIYA, ARJUN, (LT.ensureDefaultTemplates(PRIYA), LT.letterTemplates({ activeOnly: true })[0]?.id ?? "LT-1"), "", "2026-12-11"), "letter");
check("S5", "Letters: HR sees the letters issued (by number, template or person); an employee, even the one the letter is for, sees none in this group", SD.searchLetters(PRIYA, ltr.number.toLowerCase()).length === 1 && SD.searchLetters(PRIYA, "arjun").length === 1 && SD.searchLetters(ARJUN, "arjun").length === 0 && SD.searchLetters(SNEHA, ltr.number).length === 0);
check("S6", "My requests: the person's own trips and letters only; Arjun finds his letter, never Rohan's trip; Rohan finds his trips, never Arjun's letter", SD.myMore(ARJUN, "letter").length === 1 && SD.myMore(ARJUN, "trip").length === 0 && SD.myMore(ARJUN, "pune").length === 0 && SD.myMore(ROHAN, "trip").length === 2 && SD.myMore(ROHAN, "letter").length === 0);
check("S7", "My requests carry no one else's request: Sneha (who decides Rohan's trips) finds none of them as hers", SD.myMore(SNEHA, "trip").length === 0 && SD.myMore(SNEHA, "pune").length === 0);
check("S8", "an empty or unknown query gives nothing, and reads write nothing", SD.searchPeople(ARJUN, "").length === 0 && SD.searchEmployees(PRIYA, "  ").length === 0 && SD.searchPeople("EMP-9999", "a").length === 0 && (() => { const b = snapshot(); sp(PRIYA, "a"); SD.myMore(ROHAN, "t"); SD.searchLetters(PRIYA, "l"); return snapshot() === b; })());
SD.clearRecentSearches(ARJUN);
SD.addRecentSearch(ARJUN, "leave"); SD.addRecentSearch(ARJUN, "payslip"); SD.addRecentSearch(ARJUN, "Leave");
check("S9", "recent searches: newest first, no duplicates (case ignored), kept per person in officeos:search-recent:<id>", j(SD.recentSearches(ARJUN)) === j(["Leave", "payslip"]) && box(`search-recent:${ARJUN}`)?.list?.length === 2 && j(SD.recentSearches(SNEHA)) === j([]) && box(`search-recent:${SNEHA}`) === null);
["a1", "b2", "c3", "d4", "e5", "f6"].forEach((t) => SD.addRecentSearch(ARJUN, t));
SD.addRecentSearch(SNEHA, "only mine");
check("S10", "only the last 5 are kept; another person's list is separate and never shows in yours", j(SD.recentSearches(ARJUN)) === j(["f6", "e5", "d4", "c3", "b2"]) && j(SD.recentSearches(SNEHA)) === j(["only mine"]) && !j(SD.recentSearches(ARJUN)).includes("only mine"));
check("S11", "the person clears their own list (and only theirs); a one-letter text and an unknown person are not stored", (() => { SD.clearRecentSearches(ARJUN); SD.addRecentSearch(ARJUN, "x"); SD.addRecentSearch("EMP-9999", "ghost"); return j(SD.recentSearches(ARJUN)) === j([]) && j(SD.recentSearches(SNEHA)) === j(["only mine"]) && box("search-recent:EMP-9999") === null; })());

// ---------- R ----------
section("R  the reports engine (data/reports.js)");
const ids = (v) => RP.reportsFor(v).map((r) => r.id);
check("R1", "the list is by permission: an employee none; a manager the three team reports; HR eight; Finance six; the Admin all eleven", ids(ARJUN).length === 0 && j(ids(SNEHA)) === j(["attendance-summary", "overtime", "leave-balances", "training-status", "goal-progress", "oneonone-cadence" /* PM1 (behaviour: goals and 1:1s of their team) */, "review-completion" /* PM2 (behaviour: reviews of their team) */] /* HD1 (behaviour: a manager runs Training status over their team) */) && ids(PRIYA).length === 49 /* RT4b (behaviour; the RT4b reports for every module) */ /* PL1 (behaviour; the two policy reports) */ /* FT1 (behaviour; the FT1 catalog reports) */ /* RC1 (behaviour; the five recruitment reports) */ /* EN1 (behaviour: engagement:manage) */ /* PM2 (behaviour; was 13: rating distribution, review completion, 360 status, appeals, plans) */ /* PM1 (behaviour; was 10: Goal progress, Self-review completion, 1:1 cadence) */ /* HD1 (behaviour; was 8: Helpdesk summary, Training status) */ /* OX1 (behaviour; was 7: Policy acknowledgements) */ && ids(KABIR).length === 20 /* RT4b (behaviour) */ /* FT1 (behaviour; the FT1 catalog reports) */ /* PY2 (behaviour; the four payment reports) */ /* PM2 (behaviour; was 9: review completion for their team) */ /* PM1 (behaviour; was 7: the two for their team) */ /* HD1 (behaviour; was 6: Training status for their team) */ && ids(AARAV).length === 73 /* RT4b (behaviour) */ /* PL1 (behaviour; the two policy reports) */ /* FT1 (behaviour; the FT1 catalog reports) */ /* PY2 (behaviour; the four payment reports) */ /* RC1 */ /* EN1 (behaviour: engagement:manage) */ /* PM2 (behaviour; was 16) */ /* PM1 (behaviour; was 13) */ /* HD1 (behaviour; was 11) */ /* OX1 (behaviour; was 10) */ && !ids(PRIYA).includes("expenses-by-category") && !ids(KABIR).includes("headcount") && !ids(KABIR).includes("letters-issued"), `${ids(PRIYA).length} ${ids(KABIR).length} ${ids(AARAV).length}`);
check("R2", "every report has a group, columns with a type and filters; the groups are People, Attendance, Leave, Money, Documents", RP.REPORT_GROUPS.join() === "People,Attendance,Leave,Money,Documents,Assets and IT,Admin" /* FT1 (behaviour; the FT1 catalog reports) */ && RP.reportsFor(AARAV).every((r) => RP.REPORT_GROUPS.includes(r.group) && r.columns.length > 0 && r.columns.every((c) => ["text", "number", "date", "money", "minutes"].includes(c.type))));
check("R3", "a report the person has no permission for is refused when run, never run: an employee headcount, a manager's headcount, HR's expenses", !RP.runReport(ARJUN, "headcount").ok && !RP.runReport(SNEHA, "headcount").ok && !RP.runReport(PRIYA, "expenses-by-category").ok && !RP.runReport(SNEHA, "letters-issued").ok && !RP.runReport(ARJUN, "attendance-summary").ok && !RP.runReport(PRIYA, "no-such-report").ok && !RP.runReport(null, "headcount").ok);
const att = (v, f = {}) => RP.runReport(v, "attendance-summary", { from: "2026-12-01", to: "2026-12-10", ...f });
check("R4", "a manager's attendance summary has only the direct reports (Rohan, Arjun): nobody outside the team and not the manager", j(att(SNEHA).rows.map((r) => r.person)) === j(["Arjun Kapoor", "Rohan Gupta"]) && att(SNEHA).scope === "your team", j(att(SNEHA).rows.map((r) => r.person)));
check("R5", "HR's attendance summary covers every active person; a department filter narrows it", att(PRIYA).rows.length >= 8 && att(PRIYA, { department: "ENG" }).rows.length === 4 && att(PRIYA, { department: "ENG" }).rows.every((r) => r.department === "Engineering"), String(att(PRIYA).rows.length));
check("R6", "leave balances and overtime follow the same scope: a manager's list is the team, HR's everyone", RP.runReport(SNEHA, "leave-balances").rows.every((r) => ["Arjun Kapoor", "Rohan Gupta"].includes(r.person)) && RP.runReport(SNEHA, "overtime", { from: "2026-12-01", to: "2026-12-10" }).rows.length === 2 && RP.runReport(PRIYA, "leave-balances").rows.length > 2);
const hc = RP.runReport(PRIYA, "headcount").rows;
const active = S.getAllUsers().filter((u) => u.status !== "inactive");
check("R7", "headcount: by department, office and employment type; each dimension adds up to the active people", ["Department", "Office", "Employment type"].every((by) => hc.filter((r) => r.by === by).reduce((s, r) => s + r.count, 0) === active.length) && hc.find((r) => r.by === "Employment type" && r.value === "Contract")?.count === 1);
const jl = RP.runReport(PRIYA, "joiners-leavers", { from: "2026-12-01", to: "2026-12-31" }).rows;
check("R8", "joiners and leavers in a period: Neha joined 3 Dec; a leaver shows with the date they left", jl.some((r) => r.person === "Neha Verma" && r.event === "Joined" && r.date === "2026-12-03") && (() => { S.deactivateUser(AARAV, VIKRAM, "2026-12-09"); const r = RP.runReport(PRIYA, "joiners-leavers", { from: "2026-12-01", to: "2026-12-31" }).rows; S.reactivateUser(AARAV, VIKRAM); return r.some((x) => x.person === "Vikram Singh" && x.event === "Left" && x.date === "2026-12-09"); })());
check("R9", "filters are checked: a bad date, an end before the start, a period over 366 days and an unknown department are refused with a sentence", !RP.runReport(PRIYA, "joiners-leavers", { from: "2026-13-40", to: "2026-12-31" }).ok && !RP.runReport(PRIYA, "joiners-leavers", { from: "2026-12-31", to: "2026-12-01" }).ok && !RP.runReport(PRIYA, "joiners-leavers", { from: "2024-01-01", to: "2026-12-31" }).ok && !att(PRIYA, { department: "ZZZ" }).ok && RP.runReport(PRIYA, "joiners-leavers", { from: "2026-12-31", to: "2026-12-01" }).error.length > 10);
check("R10", "with no dates the period is this month so far (1 to 11 Dec 2026)", RP.runReport(PRIYA, "joiners-leavers", {}).filters.from === "2026-12-01" && RP.runReport(PRIYA, "joiners-leavers", {}).filters.to === "2026-12-11");
const csv = RP.reportCsv(PRIYA, "joiners-leavers", { from: "2026-12-01", to: "2026-12-31" });
check("R11", "the CSV writes the columns in the definition's order, a BOM first, one line per row", csv.ok && csv.text.split("\r\n")[0] === "﻿Person,Department,Event,Date" && csv.text.split("\r\n").length === jl.length + 2 && csv.name === "joiners-leavers.csv", csv.text?.split("\r\n")[0]);
check("R11b", "each CSV row holds its cells in the same order as the header (a column moved in the rows only is caught)", (() => { const jr = RP.runReport(PRIYA, "joiners-leavers", { from: "2026-12-01", to: "2026-12-31" }); return jr.rows.length > 0 && csv.text.split("\r\n")[1] === jr.columns.map((c) => jr.rows[0][c.key] ?? "").join(","); })(), csv.text?.split("\r\n")[1]);
check("R12","a CSV follows the same permission: an employee gets none, a manager only the team's rows", !RP.reportCsv(ARJUN, "attendance-summary").ok && RP.reportCsv(SNEHA, "attendance-summary", { from: "2026-12-01", to: "2026-12-10" }).text.split("\r\n").length === 4);
const ex = RP.runReport(KABIR, "expenses-by-category", { from: "2026-01-01", to: "2026-12-31" });
check("R13", "Finance's money reports run: expenses by category and department, trips over estimate, petty cash funds", ex.ok && RP.runReport(KABIR, "trips-over", {}).ok && RP.runReport(KABIR, "petty-cash-funds", {}).ok && RP.runReport(AARAV, "letters-issued", { from: "2026-12-01", to: "2026-12-31" }).rows.length === 1 && RP.runReport(PRIYA, "job-history", { from: "2026-01-01", to: "2026-12-31" }).ok);
check("R14", "letters issued lists the letter for HR with the person and who issued it", RP.runReport(PRIYA, "letters-issued", { from: "2026-12-01", to: "2026-12-31" }).rows.some((r) => r.number === ltr.number && r.person === "Arjun Kapoor" && r.issuedBy === "Priya Nair" && r.status === "Issued"));
RP.saveFilters(ARJUN, "attendance-summary", { from: "2026-12-01" });
check("R15", "saved filters: refused for a report the person can't run; kept per person for one they can; one person's never read as another's", !RP.saveFilters(ARJUN, "attendance-summary", { from: "2026-12-01" }).ok && box(`report-filters:${ARJUN}`) === null && RP.saveFilters(SNEHA, "attendance-summary", { from: "2026-12-02", to: "2026-12-09", department: "ENG" }).ok && j(RP.savedFilters(SNEHA, "attendance-summary")) === j({ from: "2026-12-02", to: "2026-12-09", department: "ENG" }) && RP.savedFilters(PRIYA, "attendance-summary") === null && box(`report-filters:${SNEHA}`).byReport["attendance-summary"].from === "2026-12-02" && box(`report-filters:${PRIYA}`) === null);
check("R16", "clearing saved filters removes only that report's, only for that person; an unknown filter key is never stored", RP.saveFilters(SNEHA, "overtime", { from: "2026-12-03", bogus: "x" }).ok && !("bogus" in box(`report-filters:${SNEHA}`).byReport.overtime) && RP.clearSavedFilters(SNEHA, "attendance-summary").ok && RP.savedFilters(SNEHA, "attendance-summary") === null && RP.savedFilters(SNEHA, "overtime") !== null);
const before3 = snapshot();
for (const r of RP.reportsFor(AARAV)) RP.runReport(AARAV, r.id, { from: "2026-12-01", to: "2026-12-31" });
RP.savedFilters(SNEHA, "overtime");
const ranOnly = snapshot() === before3;
RP.reportCsv(PRIYA, "headcount");
// AD1: an export writes one audit row (report id and row count) and nothing else
const was = Object.fromEntries(JSON.parse(before3)), is = Object.fromEntries(JSON.parse(snapshot()));
const moved = Object.keys({ ...was, ...is }).filter((k) => was[k] !== is[k]);
check("R17", "running every report writes nothing; exporting one writes only its audit row (AD1)", ranOnly && moved.length === 1 && /audit/.test(moved[0]));

console.log(`\ncd1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);