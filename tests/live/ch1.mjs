// usage: node ch1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// CH1: core HR depth (docs/core-hr.md): employment history (data/employment-history.js), data change requests (E1's, data/employee-record.js),
// letter templates and issued letters (data/letters.js), reminder rules (data/reminders.js).
//   A  the permissions: 160 in 58 modules and each role's count; the audit kinds
//   B  employment history: today or earlier applies at once through the user edit; a future date waits and applyDueChanges applies it
//      on its day (in date order, once); a leaver skipped and an inactive manager refused with one note; cancel before the day; 60 days
//      back at most (HR's setting) and never before joining; employmentOn walks the applied changes back; who sees it; reads write nothing
//   C  change requests: the old values kept on the request; employment fields can never be asked for; personal details stay the
//      person's own edit (E1); approval applies through the existing path and keeps the old value in the history
//   D  letters: the five defaults (read, then written once on HR's first visit); unknown, pay and HTML refused; the preview; missing
//      values listed, never blank; issued once with its number; never changed by a template edit; voided with a reason; who may do what
//   E  reminders: the defaults; a rule without its field skipped; birthdays and anniversaries worked out when read; a rule that is off
//      shows nothing; HR sees all, a manager their team's probation and contract only; dismissed hidden for that person only
// Every clock is 14:00 India time, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };

const S = await import("./js/data/store.js");
const EH = await import("./js/data/employment-history.js");
const LT = await import("./js/data/letters.js");
const RM = await import("./js/data/reminders.js");
const ER = await import("./js/data/employee-record.js");
const AU = await import("./js/data/audit-trail.js");
const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; return date; };
const fresh = (date = "2026-12-10") => { mem.clear(); clock(date); S.getAllUsers(); };
const snapshot = () => j([...mem.entries()].sort());
const err = (r) => (r.ok ? "ok" : `${r.field ?? ""} ${r.error}`);
const kinds = () => (JSON.parse(mem.get("officeos:audit-trail") ?? "null")?.events ?? []).map((e) => e.kind);
const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");

section("A  the permissions and the audit kinds");
fresh();
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("A1", "173 permissions in 67 modules: Admin 168, HR 102, Finance 76, Employee 43, IT 58", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160: onboarding:manage, exit:manage, documents:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j([PM.ALL_PERMISSIONS.length, Object.keys(PM.PERMISSIONS).length, counts]));
const NEW = ["employment:history", "letters:manage", "letters:issue", "letters:view-own", "reminders:manage"];
check("A2", "the 5 new permissions, none overridable", NEW.every((p) => PM.ALL_PERMISSIONS.includes(p) && !RO.OVERRIDABLE.includes(p)));
check("A3", "everyone sees job history and their own letters; HR (and the Admin) manage letters and reminders; nobody else does",
  ["admin", "hr", "fin", "emp", "it"].every((k) => ["employment:history", "letters:view-own"].every((p) => RO.ROLES[k].permissions.includes(p)))
  && ["letters:manage", "letters:issue", "reminders:manage"].every((p) => RO.ROLES.hr.permissions.includes(p) && RO.ROLES.admin.permissions.includes(p) && !RO.ROLES.fin.permissions.includes(p) && !RO.ROLES.emp.permissions.includes(p) && !RO.ROLES.it.permissions.includes(p)));
check("A4", "the new audit kinds", ["job-change-recorded", "job-change-applied", "job-change-cancelled", "job-change-refused", "job-rules-changed", "letter-template-set", "letter-issued", "letter-voided", "reminder-rules-changed"].every((k) => AU.AUDIT_KINDS.includes(k) && AU.AUDIT_LABEL[k]));

section("B  employment history");
fresh();
const before0 = snapshot();
check("B1", "reading writes nothing (history, employmentOn, the choices, the setting)", (EH.jobHistoryFor(PRIYA, ROHAN), EH.employmentOn(ROHAN, "2026-12-10"), EH.allJobChanges(), EH.jobChoices("designation", PRIYA), EH.backDays(), snapshot() === before0));
check("B2", "no change is stored at first; the back-dating limit is 60 days", EH.allJobChanges().length === 0 && EH.backDays() === 60 && box("employment-history") === null);
let r = EH.recordJobChange(PRIYA, ROHAN, { field: "designation", to: "Team Lead", effective: "2026-12-01", reason: "Promotion after the review" }, "2026-12-10");
check("B3", "a change dated earlier applies at once: the user record changes through the edit, logged as applied", r.ok && r.record.status === "applied" && r.record.from === "Senior Software Engineer" && r.record.to === "Team Lead" && S.getUser(ROHAN).designation === "Team Lead" && Boolean(r.record.appliedAt), err(r));
check("B4", "it is audited (job-change-applied) and has its history (recorded, applied)", kinds().includes("job-change-applied") && j(r.record.history.map((h) => h.what)) === j(["recorded", "applied"]));
check("B5", "employmentOn: before the change the old designation, from its day the new one", EH.employmentOn(ROHAN, "2026-11-30").designation === "Senior Software Engineer" && EH.employmentOn(ROHAN, "2026-12-01").designation === "Team Lead" && EH.employmentOn(ROHAN, "2026-12-10").department === "ENG");
r = EH.recordJobChange(PRIYA, ROHAN, { field: "department", to: "SAL", effective: "2026-12-15", reason: "Moves to the sales team" }, "2026-12-10");
check("B6", "a future date waits: pending, the user record untouched", r.ok && r.record.status === "pending" && S.getUser(ROHAN).department === "ENG" && r.record.from === "ENG", err(r));
const fut = r.record.id;
check("B7", "it is audited (job-change-recorded)", kinds().includes("job-change-recorded"));
const snapRead = snapshot();
check("B8", "reading it changes nothing, even on its day (a read never applies)", (clock("2026-12-15"), EH.jobHistoryFor(PRIYA, ROHAN), EH.employmentOn(ROHAN, "2026-12-15"), S.getUser(ROHAN).department === "ENG" && snapshot() === snapRead));
clock("2026-12-14");
let a = EH.applyDueChanges("2026-12-14");
check("B9", "the day before: nothing applied", a.applied === 0 && EH.getJobChange(fut).status === "pending" && S.getUser(ROHAN).department === "ENG", j(a));
clock("2026-12-15");
a = EH.applyDueChanges("2026-12-15");
check("B10", "on its day: applied once, through the user edit, from the value it replaced", a.applied === 1 && EH.getJobChange(fut).status === "applied" && S.getUser(ROHAN).department === "SAL" && EH.getJobChange(fut).from === "ENG", j(a));
const snapAfter = snapshot();
a = EH.applyDueChanges("2026-12-15");
const a2 = EH.applyDueChanges("2026-12-16");
check("B11", "applying again does nothing (idempotent)", a.applied === 0 && a2.applied === 0 && snapshot() === snapAfter, j([a, a2]));
check("B12", "employmentOn: department ENG on the 14th, SAL on the 15th; designation still walks back", EH.employmentOn(ROHAN, "2026-12-14").department === "ENG" && EH.employmentOn(ROHAN, "2026-12-15").department === "SAL" && EH.employmentOn(ROHAN, "2026-11-01").designation === "Senior Software Engineer");
// due changes in date order: two fields of one person, the later one first in the list
fresh();
const late = must(EH.recordJobChange(PRIYA, ARJUN, { field: "office", to: "Remote", effective: "2026-12-20", reason: "Works from home now" }, "2026-12-10"), "late");
const early = must(EH.recordJobChange(PRIYA, ARJUN, { field: "employmentType", to: "Contract", effective: "2026-12-18", reason: "Moves to a contract" }, "2026-12-10"), "early");
clock("2026-12-21");
a = EH.applyDueChanges("2026-12-21");
const evs = (box("audit-trail")?.events ?? []).filter((e) => e.kind === "job-change-applied").map((e) => e.detail.slice(0, e.detail.indexOf(":")));
check("B13", "two due changes applied in date order (the 18th, then the 20th)", a.applied === 2 && j(evs) === j([early.id, late.id]) && S.getUser(ARJUN).location === "Remote" && S.getUser(ARJUN).employmentType === "Contract", j([a, evs]));
check("B14", "employmentOn between them: the contract from the 18th, the office from the 20th", (() => { const e = EH.employmentOn(ARJUN, "2026-12-19"); return e.employmentType === "Contract" && e.office === "Gurugram office" && EH.employmentOn(ARJUN, "2026-12-17").employmentType === "Full-time"; })());
// a person who left: skipped with one note
fresh();
const left = must(EH.recordJobChange(PRIYA, ANANYA, { field: "designation", to: "Accountant", effective: "2026-12-20", reason: "Moves to finance" }, "2026-12-10"), "left");
clock("2026-12-12");
must(S.deactivateUser(PRIYA, ANANYA, "2026-12-12"), "deactivate Ananya");
clock("2026-12-20");
a = EH.applyDueChanges("2026-12-20");
const lrow = EH.getJobChange(left.id);
check("B15", "a person who left is skipped: still pending, the record untouched, one note saying why", a.applied === 0 && a.refused === 1 && lrow.status === "pending" && S.getUser(ANANYA).designation === "Sales Executive" && lrow.history.at(-1).what === "refused" && /has left/.test(lrow.history.at(-1).note), j([a, lrow.history]));
a = EH.applyDueChanges("2026-12-21");
check("B16", "the next load adds no second note", a.refused === 0 && EH.getJobChange(left.id).history.length === lrow.history.length && kinds().filter((k) => k === "job-change-refused").length === 1, j(a));
check("B17", "no change can be recorded for someone who left", !EH.recordJobChange(PRIYA, ANANYA, { field: "designation", to: "Accountant", effective: "2026-12-20", reason: "Moves to finance" }, "2026-12-20").ok);
// a new manager who became inactive: refused with a note
fresh();
const mg = must(EH.recordJobChange(PRIYA, ARJUN, { field: "reportingManager", to: VIKRAM, effective: "2026-12-20", reason: "Moves to the stores team" }, "2026-12-10"), "manager");
clock("2026-12-12");
must(S.deactivateUser(PRIYA, VIKRAM, "2026-12-12"), "deactivate Vikram");
clock("2026-12-20");
a = EH.applyDueChanges("2026-12-20");
check("B18", "a manager who is no longer active is refused with a note; the manager stays", a.refused === 1 && EH.getJobChange(mg.id).status === "pending" && S.getUser(ARJUN).reportingManagerId === SNEHA && /no longer active/.test(EH.getJobChange(mg.id).history.at(-1).note), j(a));
check("B19", "and an inactive manager can't be chosen when recording", /no longer active/.test(err(EH.recordJobChange(PRIYA, ROHAN, { field: "reportingManager", to: VIKRAM, effective: "2026-12-25", reason: "New manager" }, "2026-12-20"))));
// a manager change that applies: the reporting manager by id, the name beside it
fresh();
must(EH.recordJobChange(PRIYA, ARJUN, { field: "reportingManager", to: AARAV, effective: "2026-12-10", reason: "Reports to the admin" }, "2026-12-10"), "mgr now");
check("B20", "a manager change sets the reporting manager (id and name) through the edit", S.getUser(ARJUN).reportingManagerId === AARAV && S.getUser(ARJUN).reportingManager === "Aarav Mehta" && EH.employmentOn(ARJUN, "2026-12-09").reportingManager === SNEHA);
// cancel
fresh();
const cx = must(EH.recordJobChange(PRIYA, ROHAN, { field: "employmentType", to: "Contract", effective: "2026-12-20", reason: "Contract from the new year" }, "2026-12-10"), "cancel me");
check("B21", "only HR or an Admin may cancel", !EH.cancelJobChange(ROHAN, cx.id, "", "2026-12-11").ok && !EH.cancelJobChange(SNEHA, cx.id, "", "2026-12-11").ok);
r = EH.cancelJobChange(PRIYA, cx.id, "Not going ahead", "2026-12-11");
check("B22", "HR cancels a pending change before its day (audited)", r.ok && r.record.status === "cancelled" && kinds().includes("job-change-cancelled"), err(r));
clock("2026-12-20");
a = EH.applyDueChanges("2026-12-20");
check("B23", "a cancelled change is never applied", a.applied === 0 && S.getUser(ROHAN).employmentType !== "Contract" && EH.getJobChange(cx.id).status === "cancelled", j(a));
const onDay = must(EH.recordJobChange(PRIYA, ROHAN, { field: "office", to: "Remote", effective: "2026-12-22", reason: "Works from home" }, "2026-12-20"), "on day");
check("B24", "it can't be cancelled on its day, nor once applied", !EH.cancelJobChange(PRIYA, onDay.id, "", "2026-12-22").ok && !EH.cancelJobChange(PRIYA, mg.id ?? "EH-0", "", "2026-12-22").ok);
// the checks
fresh();
check("B25", "60 days back at most (the 11th of October from the 10th of December), not the 10th", !EH.recordJobChange(PRIYA, ROHAN, { field: "office", to: "Remote", effective: "2026-10-10", reason: "Late entry" }, "2026-12-10").ok
  && EH.recordJobChange(PRIYA, ROHAN, { field: "office", to: "Remote", effective: "2026-10-11", reason: "Late entry" }, "2026-12-10").ok);
check("B26", "HR's setting moves the limit (90 days; audited); 400 is refused", EH.setBackDays(PRIYA, 90).ok && EH.backDays() === 90 && EH.recordJobChange(PRIYA, ARJUN, { field: "office", to: "Remote", effective: "2026-10-10", reason: "Late entry" }, "2026-12-10").ok
  && !EH.setBackDays(PRIYA, 400).ok && !EH.setBackDays(ROHAN, 30).ok && kinds().includes("job-rules-changed"));
const hire = must(S.addUser(PRIYA, { name: "Kavya Nair", email: "kavya.nair@northwind.com", department: "ENG", designation: "Software Engineer", dateOfJoining: "1 Dec 2026" }), "hire");
r = EH.recordJobChange(PRIYA, hire.id, { field: "designation", to: "Senior Software Engineer", effective: "2026-11-30", reason: "Joined senior" }, "2026-12-10");
check("B27", "never before the joining date", !r.ok && r.field === "effective" && /joined/.test(r.error), err(r));
check("B28", "on the joining date is fine", EH.recordJobChange(PRIYA, hire.id, { field: "designation", to: "Senior Software Engineer", effective: "2026-12-01", reason: "Joined senior" }, "2026-12-10").ok);
check("B29", "a reason of 3 characters or more", EH.recordJobChange(PRIYA, ROHAN, { field: "designation", to: "Team Lead", effective: "2026-12-10", reason: "ok" }, "2026-12-10").field === "reason");
check("B30", "only users:edit records a change (a manager, Finance, the person: refused)", [SNEHA, KABIR, ROHAN].every((who) => !EH.recordJobChange(who, ROHAN, { field: "designation", to: "Team Lead", effective: "2026-12-10", reason: "Promotion" }, "2026-12-10").ok)
  && EH.recordJobChange(AARAV, ROHAN, { field: "designation", to: "Team Lead", effective: "2026-12-10", reason: "Promotion" }, "2026-12-10").ok);
check("B31", "a value from the list only (unknown designation, department, type refused); the same value refused", [["designation", "Wizard"], ["department", "XYZ"], ["employmentType", "Gig"], ["designation", "Team Lead"]].every(([field, to]) => !EH.recordJobChange(PRIYA, ROHAN, { field, to, effective: "2026-12-10", reason: "A change" }, "2026-12-10").ok));
must(EH.recordJobChange(PRIYA, ARJUN, { field: "designation", to: "Senior Software Engineer", effective: "2026-12-30", reason: "Next promotion" }, "2026-12-10"), "pending one");
check("B32", "one change per field waits at a time", /already waiting/.test(err(EH.recordJobChange(PRIYA, ARJUN, { field: "designation", to: "Team Lead", effective: "2026-12-31", reason: "Another" }, "2026-12-10"))));
check("B33", "a change can't be dated before a later one that already took effect", /already took effect/.test(err(EH.recordJobChange(PRIYA, ROHAN, { field: "designation", to: "Software Engineer", effective: "2026-12-05", reason: "Back-dated" }, "2026-12-10"))));
// who sees it
check("B34", "the person, their manager, HR and the Admin see the history; another employee and Finance don't", [ROHAN, SNEHA, PRIYA, AARAV].every((v) => Array.isArray(EH.jobHistoryFor(v, ROHAN)))
  && EH.jobHistoryFor(ARJUN, ROHAN) === null && EH.jobHistoryFor(KABIR, ROHAN) === null && Array.isArray(EH.jobHistoryFor(KABIR, KABIR)));
check("B35", "the history is newest first", (() => { const l = EH.jobHistoryFor(PRIYA, ROHAN); return l.length >= 2 && l[0].effective >= l[1].effective; })());
check("B36", "employmentAt is pure: the given values and changes only", j(EH.employmentAt({ designation: "B", department: "D2" }, [{ id: "EH-1", field: "designation", from: "A", to: "B", effective: "2026-01-10", status: "applied" }, { id: "EH-2", field: "department", from: "D1", to: "D2", effective: "2026-02-01", status: "cancelled" }], "2026-01-09")) === j({ designation: "A", department: "D2" }));
check("B37", "the stored change has the brief's shape", (() => { const c = EH.allJobChanges()[0]; return j(Object.keys(c).sort()) === j(["appliedAt", "effective", "field", "from", "history", "id", "reason", "recordedAt", "recordedBy", "status", "to", "userId"]); })());

section("C  data change requests");
fresh();
check("C1", "an employee can't ask for an employment field (designation, department, manager, type, location)", ["designation", "department", "manager", "employmentType", "location", "dateOfJoining"].every((k) => !ER.requestChange(ARJUN, { [k]: "x" }).ok));
check("C2", "nor change one on their profile", !ER.saveFields(ARJUN, ARJUN, { designation: "Team Lead" }).ok && S.getUser(ARJUN).designation === "Software Engineer");
const ph = ER.saveFields(ARJUN, ARJUN, { phone: "+91 98765 00000", address: "Sector 57, Gurugram" });
check("C3", "personal details stay the person's own edit (E1), each kept old -> new in the history", ph.ok && S.getUser(ARJUN).phone === "+91 98765 00000" && ER.historyFor(PRIYA, ARJUN).some((h) => h.field === "phone" && h.from === "+91 98765 43210" && h.to === "+91 98765 00000"), err(ph));
r = ER.requestChange(ARJUN, { bankAccount: "123456789012", ifsc: "HDFC0001234" });
check("C4", "a bank change asked for keeps the old values on the request (masked, never in full)", r.ok && r.record.from && "bankAccount" in r.record.from && "ifsc" in r.record.from && !String(r.record.from.bankAccount).includes("123456789012") && ER.changeFromText(r.record).length === Object.keys(r.record.changes).length && ER.changeFromText(r.record).some(([l, from]) => l === "Bank account" && from === "•••• •••• 4821"), j(r.record?.from));
const reqId = r.record.id;
check("C5", "an older request with no old values reads as before", j(ER.changeFromText({ changes: { pan: "ABCPE1234F" } })) === "[]");
r = ER.decideChange(PRIYA, reqId, "approved");
check("C6", "HR approves: it applies through the existing path, the history keeps from and to, audited", r.ok && ER.historyFor(PRIYA, ARJUN).filter((h) => h.how === "request").some((h) => h.field === "bankAccount" && h.from === "•••• •••• 4821") && kinds().includes("change-approved") && ER.getProfileChange(reqId).from.ifsc !== undefined, err(r));
check("C7", "nobody decides their own", !ER.decideChange(ARJUN, must(ER.requestChange(ARJUN, { pan: "ABCPE1234F" }), "pan").id, "approved").ok);

section("D  letters");
fresh();
const d0 = snapshot();
const defs = LT.letterTemplates();
check("D1", "five defaults read before anything is stored (offer, appointment, confirmation, experience, relieving), nothing written", defs.length === 5 && j(defs.map((t) => t.kind)) === j(["offer", "appointment", "confirmation", "experience", "relieving"]) && snapshot() === d0 && defs.every((t) => !LT.templateProblem(t)));
check("D2", "an employee's visit writes nothing; HR's first visit writes them once", LT.ensureDefaultTemplates(ARJUN) === false && box("letter-templates") === null && LT.ensureDefaultTemplates(PRIYA) === true && box("letter-templates").list.length === 5 && LT.ensureDefaultTemplates(PRIYA) === false);
r = LT.saveTemplate(PRIYA, { name: "Bonus letter", kind: "other", body: "Dear {{name}}, your bonus is {{salary}} this year. {{company}}" });
check("D3", "a salary placeholder is refused (pay waits for payroll's rules)", !r.ok && /Pay can't go in a letter/.test(r.error) && j(r.unknown) === j(["salary"]), err(r));
r = LT.saveTemplate(PRIYA, { name: "Odd letter", kind: "other", body: "Dear {{name}}, your team is {{teem}} and {{name}} again." });
check("D4", "an unknown placeholder is refused and named", !r.ok && j(r.unknown) === j(["teem"]), err(r));
check("D5", "HTML is refused", !LT.saveTemplate(PRIYA, { name: "Html letter", kind: "other", body: "Dear {{name}}, <b>welcome</b> to {{company}}." }).ok && LT.saveTemplate(PRIYA, { name: "Maths letter", kind: "other", body: "Dear {{name}}, 3 < 5 and 7 > 2 at {{company}}." }).ok);
check("D6", "only letters:manage changes templates", !LT.saveTemplate(ARJUN, { name: "Mine", kind: "other", body: "Dear {{name}}, hello from {{company}}." }).ok && !LT.saveTemplate(KABIR, { name: "Mine", kind: "other", body: "Dear {{name}}, hello from {{company}}." }).ok);
const p = LT.previewLetter(PRIYA, ARJUN, "LT-1", "2026-12-10");
check("D7", "the preview fills every placeholder (name, designation, manager, office, joining date, today, company)", p.ok && p.missing.length === 0 && /Dear Arjun Kapoor,/.test(p.text) && /Software Engineer/.test(p.text) && /Sneha Rao/.test(p.text) && /Gurugram office/.test(p.text) && /12 January 2023/.test(p.text) && /^10 December 2026/.test(p.text) && !/\{\{/.test(p.text), p.text);
const pe = LT.previewLetter(PRIYA, ARJUN, "LT-4", "2026-12-10");
check("D8", "a value that is missing is listed (an active person has no last working day), not left blank", pe.ok && j(pe.missing) === j(["lastWorkingDay"]) && /\{\{lastWorkingDay\}\}/.test(pe.text));
r = LT.issueLetter(PRIYA, ARJUN, "LT-4", "", "2026-12-10");
check("D9", "a letter with a missing value can't be issued", !r.ok && j(r.missing) === j(["lastWorkingDay"]) && box("letters-issued") === null, err(r));
// (CH1 mutant 13: for a person whose letter fills completely, so the refusal is the permission's, not a missing value's)
check("D10", "only letters:issue issues (the person, a manager, Finance: refused)", [ARJUN, SNEHA, KABIR].every((w) => { const x = LT.issueLetter(w, ARJUN, "LT-1", "", "2026-12-10"); return !x.ok && /can't issue/.test(x.error); }) && box("letters-issued") === null);
r = LT.issueLetter(PRIYA, ARJUN, "LT-1", "Sent by email", "2026-12-10");
check("D11", "issued: numbered LTR-2026-0001, the filled text kept, audited", r.ok && r.record.number === "LTR-2026-0001" && r.record.text === p.text && r.record.templateName === "Offer letter" && kinds().includes("letter-issued"), err(r));
const first = r.record;
const second = must(LT.issueLetter(AARAV, PRIYA, "LT-2", "", "2026-12-10"), "second");
check("D12", "the next is LTR-2026-0002", second.number === "LTR-2026-0002");
must(LT.saveTemplate(PRIYA, { id: "LT-1", name: "Offer letter", kind: "offer", body: "A new offer text for {{name}} at {{company}}, rewritten." }), "edit template");
check("D13", "a template edit doesn't touch a letter already issued", LT.getLetter(first.id).text === p.text && LT.lettersFor(ARJUN, ARJUN)[0].text === p.text);
check("D14", "voiding needs a reason; it stays on record, marked, audited", !LT.voidLetter(PRIYA, first.id, "no").ok && LT.voidLetter(PRIYA, first.id, "Wrong joining date").ok && LT.getLetter(first.id).voidReason === "Wrong joining date" && LT.allLetters().length === 2 && kinds().includes("letter-voided") && !LT.voidLetter(PRIYA, first.id, "Again please").ok);
check("D15", "only letters:issue voids", !LT.voidLetter(ARJUN, second.id, "Not mine").ok);
check("D16", "the person sees their own letters; HR anyone's; a manager and another employee don't", LT.lettersFor(ARJUN, ARJUN).length === 1 && LT.lettersFor(PRIYA, ARJUN).length === 1 && LT.lettersFor(SNEHA, ARJUN) === null && LT.lettersFor(ROHAN, ARJUN) === null);
check("D17", "a turned-off template can't be issued; turning it off is letters:manage", !LT.setTemplateActive(ARJUN, "LT-3", false).ok && LT.setTemplateActive(PRIYA, "LT-3", false).ok && !LT.issueLetter(PRIYA, ROHAN, "LT-3", "", "2026-12-10").ok && LT.letterTemplates({ activeOnly: true }).length === 5);
const leaver = LT.letterValues(ANANYA, "2026-12-10");
must(S.deactivateUser(PRIYA, ANANYA, "2026-12-10"), "Ananya leaves");
check("D18", "a leaver's experience letter has their last working day", !leaver.lastWorkingDay && LT.previewLetter(PRIYA, ANANYA, "LT-4", "2026-12-10").missing.length === (S.getUser(ANANYA).dateOfJoining ? 0 : 1) && /10 December 2026/.test(LT.previewLetter(PRIYA, ANANYA, "LT-4", "2026-12-10").text));
check("D19", "the stored letter has the brief's shape (void fields only once voided)", j(Object.keys(LT.getLetter(second.id)).sort()) === j(["id", "issuedAt", "issuedBy", "kind", "note", "number", "templateId", "templateName", "text", "userId"]));

section("E  reminders");
fresh();
const e0 = snapshot();
const rules = RM.reminderRules();
check("E1", "the defaults: probation (15 days), contract (30) and confirmation (7, OX1) on, the rest off; reading writes nothing", rules.probationEnding.on && rules.probationEnding.days === 15 && rules.contractEnding.on && rules.contractEnding.days === 30 && rules.confirmationDue.on && rules.confirmationDue.days === 7 /* OX1 (behaviour; was off: the field exists now) */ && !rules.birthday.on && !rules.workAnniversary.on && (RM.remindersFor(PRIYA, "2026-12-10"), snapshot() === e0));
check("E2", "every rule's field exists on the employee record (OX1: probation, contract and confirmation were skipped without one)", RM.ruleFieldExists("probationEnding") && RM.ruleFieldExists("contractEnding") && RM.ruleFieldExists("confirmationDue") /* OX1 (behaviour; were missing) */ && RM.ruleFieldExists("birthday") && RM.ruleFieldExists("workAnniversary"));
must(S.updateUser(PRIYA, ROHAN, { dob: "1995-12-13" }), "Rohan's birthday");
must(S.updateUser(PRIYA, ANANYA, { dob: "1993-12-12" }), "Ananya's birthday");
check("E3", "a rule that is off shows nothing (birthday off by default)", RM.remindersFor(PRIYA, "2026-12-10").length === 0);
check("E4", "only reminders:manage sets the rules (audited); days 0 to 90", !RM.setReminderRules(SNEHA, { birthday: { on: true } }).ok && !RM.setReminderRules(PRIYA, { probationEnding: { days: 91 } }).ok && RM.setReminderRules(PRIYA, { birthday: { on: true }, workAnniversary: { on: true } }).ok && kinds().includes("reminder-rules-changed"));
const hr = RM.remindersFor(PRIYA, "2026-12-10");
check("E5", "HR sees birthdays in the next 7 days, worked out from the record", hr.some((x) => x.key === "birthday:EMP-1042:2026-12-13" && x.days === 3 && x.text === "Rohan Gupta's birthday is in 3 days") && hr.some((x) => x.key === "birthday:EMP-1017:2026-12-12"), j(hr.map((x) => x.key)));
check("E6", "the Admin sees the same; Finance and an employee see none", j(RM.remindersFor(AARAV, "2026-12-10").map((x) => x.key)) === j(hr.map((x) => x.key)) && RM.remindersFor(KABIR, "2026-12-10").length === 0 && RM.remindersFor(ARJUN, "2026-12-10").length === 0);
check("E7", "a manager doesn't see birthdays (probation and contract only), nor anything of another team", RM.remindersFor(SNEHA, "2026-12-10").length === 0);
const synthetic = [{ key: "probationEnding:EMP-1042:2026-12-20", rule: "probationEnding", userId: ROHAN }, { key: "probationEnding:EMP-1017:2026-12-20", rule: "probationEnding", userId: ANANYA }, { key: "contractEnding:EMP-1105:2026-12-30", rule: "contractEnding", userId: ARJUN }, { key: "birthday:EMP-1042:2026-12-13", rule: "birthday", userId: ROHAN }];
check("E8", "a manager's scope: their direct reports' probation and contract reminders only", j(RM.scopeReminders(SNEHA, synthetic).map((x) => x.key)) === j(["probationEnding:EMP-1042:2026-12-20", "contractEnding:EMP-1105:2026-12-30"]) && RM.scopeReminders(KABIR, synthetic).length === 0 && RM.scopeReminders(PRIYA, synthetic).length === 4);
check("E9", "a rule with its field works out its own days ahead (a probation end in 15 days: in; 16: out)", (() => {
  const users = [{ id: "X1", status: "active", probationEnd: "2026-12-25" }, { id: "X2", status: "active", probationEnd: "2026-12-26" }, { id: "X3", status: "inactive", probationEnd: "2026-12-20" }];
  const l = RM.remindersOn(users, RM.reminderRules(), "2026-12-10", () => true);
  return j(l.map((x) => x.key)) === j(["probationEnding:X1:2026-12-25"]);
})());
check("E10", "an anniversary counts the years (Arjun: 4 years on 12 Jan 2027, from 6 Jan); none in the joining year", (() => {
  const l = RM.remindersOn([S.getUser(ARJUN), { id: "N1", status: "active", dateOfJoining: "2026-12-12" }], RM.reminderRules(), "2027-01-06");
  return l.length === 1 && l[0].key === "workAnniversary:EMP-1105:2027-01-12" && l[0].years === 4 && RM.reminderText(l[0]) === "Arjun Kapoor completes 4 years in 6 days";
})());
r = RM.dismissReminder(PRIYA, "birthday:EMP-1042:2026-12-13");
check("E11", "dismissed: gone for HR, still there for the Admin", r.ok && !RM.remindersFor(PRIYA, "2026-12-10").some((x) => x.userId === ROHAN) && RM.remindersFor(AARAV, "2026-12-10").some((x) => x.userId === ROHAN));
check("E12", "next year's birthday is a new reminder", RM.remindersFor(PRIYA, "2027-12-10").some((x) => x.key === "birthday:EMP-1042:2027-12-13"));
must(RM.setReminderRules(PRIYA, { birthday: { on: false } }), "birthday off");
check("E13", "turned off again: no birthdays", !RM.remindersFor(AARAV, "2026-12-10").some((x) => x.rule === "birthday"));
must(S.deactivateUser(PRIYA, ANANYA, "2026-12-10"), "Ananya leaves");
must(RM.setReminderRules(PRIYA, { birthday: { on: true } }), "birthday on");
check("E14", "someone who left has no reminders", !RM.remindersFor(AARAV, "2026-12-10").some((x) => x.userId === ANANYA));
check("E15", "the stores' shapes", (() => { const rr = box("reminder-rules"), dd = box("reminder-dismissed"); return rr.version === 1 && rr.setBy === PRIYA && Boolean(rr.setAt) && Object.keys(rr.rules).length === 5 && dd.version === 1 && Boolean(dd.map[PRIYA]["birthday:EMP-1042:2026-12-13"]); })());

console.log(`\n${passed} passed, ${failed} failed`);