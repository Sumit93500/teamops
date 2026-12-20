// usage: node ad1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// AD1: the Admin's report catalog, saved report views, the export row, and the Audit log (docs/admin-reports-audit.md).
//   P  no new permission (168 in 65 modules); the eleven new audit kinds
//   C  the catalog: who may manage it, turn a report off (not listed, not run, not exported, filters not saved), recommend, rename a group,
//      "who can run it today", last changed, and it can't widen a scope
//   V  views: own columns only and in order, a manager's scope unchanged, shared only with people who can run the report, only the owner changes
//   E  every CSV export writes one row: report id, row count, the viewer
//   A  the audit log: who may open it, HR sees only rows about people, filters (local days), search, newest first, log check, audit-viewed, CSV
//   R  nothing changes or deletes a row; reads write nothing
// The clock is a fixed instant (Tue 15 Dec 2026, 18:00 UTC), the same date in India (15th, 23:30), UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
NOW = RealDate.UTC(2026, 11, 15, 18, 0);

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const RP = await import("./js/data/reports.js");
const RC = await import("./js/data/report-catalog.js");
const RS = await import("./js/data/report-settings.js");
const RV = await import("./js/data/report-views.js");
const AL = await import("./js/data/audit-log.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const snapshot = () => j([...mem.entries()].sort());
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const rows = () => AU.allEvents();
const since = (n) => rows().slice(0, rows().length - n);   // the rows written after the first n
const ids = (v) => RP.reportsFor(v).map((r) => r.id);
const FROM = "2026-12-01", TO = "2026-12-15";

// ---------- P ----------
section("P  permissions and audit kinds");
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "no new permission: 168 in 65 modules (Admin 168, HR 102, Finance 76, Employee 43, IT 58)", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j(counts));
const NEW_KINDS = ["report-disabled", "report-enabled", "report-recommended", "report-unrecommended", "report-group-renamed", "report-view-saved", "report-view-shared", "report-view-deleted", "report-exported", "audit-viewed", "audit-exported"];
check("P2", "the eleven new audit kinds exist, each with a label", NEW_KINDS.every((k) => AU.AUDIT_KINDS.includes(k) && AU.AUDIT_LABEL[k]));
check("P3", "every audit kind has an area other than Other; a kind the code doesn't know is Other and shows its raw name", AU.AUDIT_KINDS.every((k) => AL.areaOf(k) !== "Other") && AL.areaOf("mystery-thing") === "Other" && AL.labelOf("mystery-thing") === "mystery-thing", j(AU.AUDIT_KINDS.filter((k) => AL.areaOf(k) === "Other")));

// ---------- C ----------
section("C  the report catalog");
check("C1", "only the Admin manages it: HR, Finance, a manager and an employee get nothing and can change nothing", RC.catalogFor(PRIYA) === null && RC.catalogFor(KABIR) === null && RC.catalogFor(SNEHA) === null && RC.catalogFor(ARJUN) === null && RC.catalogGroups(PRIYA) === null
  && !RC.setReportEnabled(PRIYA, "headcount", false).ok && !RC.setReportRecommended(KABIR, "headcount", true).ok && !RC.renameGroup(PRIYA, "People", "Staff").ok && box("report-catalog-settings") === null);
const cat = RC.catalogFor(AARAV);
const defs = RP.reportDefinitions();
check("C2", "it lists every definition in the engine, each with its group, permission and about", cat.length === defs.length && cat.every((r, i) => r.id === defs[i].id && r.group && r.permission && r.about && r.enabled && !r.recommended && r.lastChanged === null));
const ov = cat.find((r) => r.id === "overtime"), hc = cat.find((r) => r.id === "headcount");
check("C3", "who can run it today: headcount is HR and the Admin; overtime adds managers over their own team", j(hc.who.roles) === j(["Admin", "HR Manager"]) && hc.who.team === 0 && hc.who.everyone === 2 && ov.who.team > 0 && ov.who.everyone === 2 && ov.who.people === ov.who.everyone + ov.who.team, j([hc.who, ov.who]));
const before = rows().length;
const off = RC.setReportEnabled(AARAV, "overtime", false);
check("C4", "turning a report off: nobody lists it (the Admin and HR too), a manager's team included", off.ok && off.changed && [AARAV, PRIYA, SNEHA].every((v) => !ids(v).includes("overtime")) && ids(PRIYA).includes("headcount"));
check("C5", "a report turned off can't be run or exported, and its filters can't be saved", [AARAV, PRIYA, SNEHA].every((v) => !RP.runReport(v, "overtime", {}).ok && !RP.reportCsv(v, "overtime", {}).ok) && RP.runReport(PRIYA, "overtime", {}).error === "This report is turned off." && !RP.saveFilters(PRIYA, "overtime", { from: FROM }).ok);
check("C6", "one audit row for turning it off (id only); the same switch again writes nothing", since(before).length === 1 && since(before)[0].kind === "report-disabled" && since(before)[0].detail === "report overtime" && since(before)[0].userId === null && !RC.setReportEnabled(AARAV, "overtime", false).changed && since(before).length === 1);
check("C7", "the catalog still lists it, as off, with who changed it last", (() => { const r = RC.catalogFor(AARAV).find((x) => x.id === "overtime"); return r.enabled === false && r.lastChanged?.by === "Aarav Mehta" && r.who.everyone === 2; })());
check("C8", "turning it on again restores it", RC.setReportEnabled(AARAV, "overtime", true).changed && ids(PRIYA).includes("overtime") && RP.runReport(PRIYA, "overtime", {}).ok);
check("C9", "a report recommended carries the flag on the Reports list; others don't get the field", RC.setReportRecommended(AARAV, "headcount", true).ok && RP.reportsFor(PRIYA).find((r) => r.id === "headcount").recommended === true && !("recommended" in RP.reportsFor(PRIYA).find((r) => r.id === "overtime")) && RC.setReportRecommended(AARAV, "headcount", false).changed && !("recommended" in RP.reportsFor(PRIYA).find((r) => r.id === "headcount")));
check("C10", "renaming a group changes its label shown, never the definition's group", RC.renameGroup(AARAV, "People", "Our people").ok && RP.reportsFor(PRIYA).find((r) => r.id === "headcount").groupLabel === "Our people" && RP.reportsFor(PRIYA).find((r) => r.id === "headcount").group === "People" && RP.reportDefinitions().find((r) => r.id === "headcount").group === "People" && !("groupLabel" in RP.reportsFor(PRIYA).find((r) => r.id === "overtime")));
check("C11", "a group name: at most 40, unique, an unknown group refused; empty goes back to the built-in name; the audit row holds the group, not the words", !RC.renameGroup(AARAV, "Leave", "x".repeat(41)).ok && !RC.renameGroup(AARAV, "Leave", "Our People").ok && !RC.renameGroup(AARAV, "Nope", "A").ok && !rows().some((e) => /Our people/.test(e.detail)) && RC.renameGroup(AARAV, "People", "").changed && !("groupLabel" in RP.reportsFor(PRIYA).find((r) => r.id === "headcount")));
// no way to widen: a tampered settings box changes nothing but the four settings
const sneRows = () => RP.runReport(SNEHA, "attendance-summary", { from: FROM, to: TO }).rows.length;
const teamBefore = sneRows();
mem.set("officeos:report-catalog-settings", j({ version: 1, disabled: [], groupNames: {}, recommended: [], scope: { "attendance-summary": "everyone" }, permission: { headcount: "dashboard:view" }, scopes: { "attendance-summary": null } }));
check("C12", "nothing in the settings can widen a report: a manager still gets the team only and an employee nothing", sneRows() === teamBefore && teamBefore < RP.runReport(PRIYA, "attendance-summary", { from: FROM, to: TO }).rows.length && !RP.runReport(ARJUN, "headcount", {}).ok && !RP.runReport(SNEHA, "headcount", {}).ok);
check("C13", "the catalog module has no way to change a permission or a scope (no such function)", !Object.keys(RC).some((k) => /permission|scope/i.test(k)) && RS.catalogSettings().disabled.length === 0 && Object.keys(RS.catalogSettings()).sort().join() === "disabled,groupNames,recommended,setAt,setBy");
mem.delete("officeos:report-catalog-settings");

// ---------- V ----------
section("V  report views");
const def = RP.reportsFor(PRIYA).find((r) => r.id === "attendance-summary");
const v1 = RV.saveView(PRIYA, { reportId: "attendance-summary", name: "Late only", columns: ["late", "person"], filters: { from: FROM, to: TO, department: "ENG", junk: "x" }, shareWith: "emp" });
check("V1", "a view keeps the chosen columns in their order and only the report's own filters", v1.ok && v1.view.id === "RV-1" && j(v1.view.columns) === j(["late", "person"]) && !("junk" in v1.view.filters) && v1.view.filters.department === "ENG" && box("report-views").next === 2 && !j(box("report-views")).includes("Arjun"));
check("V2", "a view can't add a column the report doesn't offer, repeat one, have none, or name an unknown role", !RV.saveView(PRIYA, { reportId: "attendance-summary", name: "Pay", columns: ["person", "salary"] }).ok && !RV.saveView(PRIYA, { reportId: "attendance-summary", name: "Twice", columns: ["person", "person"] }).ok && !RV.saveView(PRIYA, { reportId: "attendance-summary", name: "None", columns: [] }).ok && !RV.saveView(PRIYA, { reportId: "attendance-summary", name: "Role", columns: ["person"], shareWith: "boss" }).ok && box("report-views").list.length === 1);
const csvCols = (v, cols, f = { from: FROM, to: TO }) => { const r = RP.reportCsv(v, "attendance-summary", f, cols); return r.ok ? r.text.replace(/^﻿/, "").split("\r\n")[0] : ""; };
check("V3", "the CSV follows the view's columns in the view's order", csvCols(PRIYA, ["late", "person"]) === "Late,Person" && csvCols(PRIYA, ["person", "late"]) === "Person,Late", csvCols(PRIYA, ["late", "person"]));
check("V4", "a column the report doesn't offer is never written (a tampered view), and no usable column means every column", csvCols(PRIYA, ["person", "salary", "userId"]) === "Person" && csvCols(PRIYA, ["salary"]) === def.columns.map((c) => c.label).join(","));
const sharedForManager = RV.viewsFor(SNEHA, "attendance-summary");
check("V5", "shared with Employee: a manager (an Employee role) who can run it sees it, marked not theirs, with the owner's name", sharedForManager.length === 1 && sharedForManager[0].mine === false && sharedForManager[0].ownerName === "Priya Nair");
check("V6", "an employee who can't run the report doesn't see the shared view", RV.viewsFor(ARJUN, "attendance-summary").length === 0 && RV.viewsFor(KABIR, "attendance-summary").length === 0);
const asSneha = RP.runReport(SNEHA, "attendance-summary", sharedForManager[0].filters);
const team = RP.runReport(SNEHA, "attendance-summary", { from: FROM, to: TO }).rows.map((r) => r.person);
check("V7", "a manager using a shared view still sees only their direct reports, whatever its filters ask", asSneha.ok && asSneha.scope === "your team" && asSneha.rows.every((r) => team.includes(r.person)) && RP.runReport(SNEHA, "attendance-summary", { from: FROM, to: TO, department: "HR" }).rows.every((r) => team.includes(r.person)));
check("V8", "only the owner changes or deletes a view (another user and the Admin refused)", !RV.saveView(SNEHA, { id: "RV-1", reportId: "attendance-summary", name: "Mine now", columns: ["person"] }).ok && !RV.saveView(AARAV, { id: "RV-1", reportId: "attendance-summary", name: "Mine now", columns: ["person"] }).ok && !RV.deleteView(SNEHA, "RV-1").ok && !RV.deleteView(AARAV, "RV-1").ok && box("report-views").list[0].name === "Late only");
const rowsV = rows().length;
const v2 = RV.saveView(PRIYA, { id: "RV-1", reportId: "attendance-summary", name: "Late, ENG", columns: ["person", "late"], filters: {}, shareWith: null });
check("V9", "the owner changes it in place; unshared, only they see it; saving writes a row with ids only", v2.ok && v2.view.id === "RV-1" && box("report-views").list.length === 1 && RV.viewsFor(SNEHA, "attendance-summary").length === 0 && since(rowsV).length === 1 && since(rowsV)[0].kind === "report-view-saved" && since(rowsV)[0].detail === "view RV-1 of report attendance-summary");
const rowsS = rows().length;
RV.saveView(PRIYA, { id: "RV-1", reportId: "attendance-summary", name: "Late, ENG", columns: ["person", "late"], shareWith: "hr" });
check("V10", "sharing writes a second row naming the role", j(since(rowsS).map((e) => e.kind).sort()) === j(["report-view-saved", "report-view-shared"]));
check("V11", "an employee can't save a view of a report they can't run; a turned-off report has no views", !RV.saveView(ARJUN, { reportId: "attendance-summary", name: "x", columns: ["person"] }).ok && (RC.setReportEnabled(AARAV, "attendance-summary", false), RV.viewsFor(PRIYA, "attendance-summary").length === 0 && !RV.saveView(PRIYA, { reportId: "attendance-summary", name: "y", columns: ["person"] }).ok) && (RC.setReportEnabled(AARAV, "attendance-summary", true), true));
const rowsD = rows().length;
check("V12", "the owner deletes it, with one row", RV.deleteView(PRIYA, "RV-1").ok && box("report-views").list.length === 0 && since(rowsD).length === 1 && since(rowsD)[0].kind === "report-view-deleted");

// ---------- E ----------
section("E  the export row");
const rowsE = rows().length;
const ex = RP.reportCsv(PRIYA, "headcount", {});
const er = since(rowsE);
check("E1", "one export, one audit row: the viewer, the report id and the row count", ex.ok && er.length === 1 && er[0].kind === "report-exported" && er[0].actorId === PRIYA && er[0].userId === null && er[0].detail === `report headcount: ${ex.count} rows`, j(er));
const ex2 = RP.reportCsv(SNEHA, "attendance-summary", { from: FROM, to: TO }, ["person"]);
check("E2", "the row holds nothing of the data", !j(since(rowsE)).includes("Arjun") && ex2.ok && since(rowsE).length === 2 && since(rowsE)[0].actorId === SNEHA);
const rowsF = rows().length;
check("E3", "a refused export writes nothing", !RP.reportCsv(ARJUN, "headcount").ok && !RP.reportCsv(PRIYA, "nope").ok && rows().length === rowsF);

// ---------- A ----------
section("A  the audit log");
const at = (d, h = 10) => new RealDate(2026, 11, d, h, 0).getTime();   // local days, whatever the zone
AU.logEvent({ actorId: PRIYA, userId: ARJUN, kind: "field-changed", detail: "Designation changed." }, at(1));
AU.logEvent({ actorId: PRIYA, userId: ROHAN, kind: "field-revealed", detail: "Bank account shown in full." }, at(8, 23));
AU.logEvent({ actorId: null, userId: ARJUN, kind: "signin-failed", detail: "3 failed attempts." }, at(9, 0));
AU.logEvent({ actorId: AARAV, userId: null, kind: "region-settings-changed", detail: "Region changed." }, at(9, 1));
AU.logEvent({ actorId: AARAV, userId: ROHAN, kind: "it-override", detail: "Admin override." }, at(10));
AU.logEvent({ actorId: ROHAN, userId: ROHAN, kind: "day-fix-requested", detail: "REQ-9 asked." }, at(14, 23));
check("A1", "open to holders of audit:view only: the Admin and HR yes; Finance, a manager and an employee no", AL.mayOpenAuditLog(AARAV) && AL.mayOpenAuditLog(PRIYA) && !AL.mayOpenAuditLog(KABIR) && !AL.mayOpenAuditLog(SNEHA) && !AL.mayOpenAuditLog(ARJUN) && !AL.auditRows(KABIR).ok && AL.logCheck(SNEHA) === null && !AL.auditCsv(ARJUN).ok && !AL.recordAuditView(ARJUN).ok);
const all = AL.auditRows(AARAV, { from: "", to: "" });
check("A2", "the Admin sees every row, newest first, with the label, the stored detail exactly and both names", all.ok && all.full && all.rows.length === rows().length && all.total === rows().length && all.rows.every((r, i, a) => i === 0 || a[i - 1].at >= r.at) && (() => { const r = all.rows.find((x) => x.kind === "field-revealed"); return r.detail === "Bank account shown in full." && r.label === "Sensitive field shown" && r.actor === "Priya Nair" && r.person === "Rohan Gupta"; })(), j(all.rows.find((x) => x.kind === "field-revealed")));
const hr = AL.auditRows(PRIYA, { from: "", to: "" });
check("A3", "HR sees only rows about a person and outside the Admin area: no rule change, no Admin override, no export or catalog row", hr.ok && !hr.full && hr.rows.length === 4 && hr.rows.every((r) => r.userId && r.area !== "Admin") && !hr.rows.some((r) => ["region-settings-changed", "it-override", "report-exported"].includes(r.kind)) && !hr.options.kinds.some((k) => k.area === "Admin"), j(hr.rows.map((r) => r.kind)));
const week = AL.auditRows(AARAV);
check("A4", "by default the last 7 days (9 to 15 Dec) by the local day: 9 Dec 00:00 is in, 8 Dec 23:00 and 1 Dec are not", week.filters.from === "2026-12-09" && week.filters.to === "2026-12-15" && week.rows.some((r) => r.kind === "signin-failed") && !week.rows.some((r) => r.kind === "field-revealed" || r.kind === "field-changed") && week.rows.some((r) => r.kind === "day-fix-requested"), j([week.filters, week.rows.map((r) => [r.kind, r.date])]));
const only = (f) => AL.auditRows(AARAV, { from: "", to: "", ...f }).rows;
check("A5", "a range is inclusive on both days", only({ from: "2026-12-08", to: "2026-12-09" }).map((r) => r.kind).sort().join() === "field-revealed,region-settings-changed,signin-failed" && only({ from: "2026-12-14", to: "2026-12-14" }).some((r) => r.kind === "day-fix-requested"), j(only({ from: "2026-12-08", to: "2026-12-09" }).map((r) => r.kind)));
check("A6", "filters by actor (and nobody signed in), by person, by kind, by area and by words in the action or the detail", only({ actorId: AARAV }).every((r) => r.actorId === AARAV) && only({ actorId: AARAV }).length >= 2 && only({ actorId: "system" }).every((r) => !r.actorId) && only({ userId: ROHAN }).every((r) => r.userId === ROHAN) && only({ kind: "it-override" }).length === 1 && only({ kind: "area:Sign-in" }).every((r) => r.area === "Sign-in") && only({ kind: "area:Sign-in" }).length >= 1 && only({ q: "bank account" }).length === 1 && only({ q: "Sensitive field" }).length === 1 && only({ q: "zzzz" }).length === 0);
const opts = AL.auditRows(AARAV, { from: "", to: "" }).options;
check("A7", "the lists offered hold only what the viewer can see", opts.actors.some((a) => a.value === AARAV) && !AL.auditRows(PRIYA).options.kinds.some((k) => k.value === "region-settings-changed") && opts.kinds.every((k) => k.area));
mem.set("officeos:audit-trail", (() => { const b = box("audit-trail"); b.events.push({ id: `AU-${b.nextNum++}`, at: new RealDate(at(11)).toISOString(), actorId: PRIYA, userId: ROHAN, kind: "mystery-thing", detail: "?" }); return j(b); })());
check("A8", "a kind the code doesn't know shows its raw name to the Admin and is hidden from HR", only({ kind: "mystery-thing" })[0]?.label === "mystery-thing" && only({ kind: "mystery-thing" })[0]?.area === "Other" && !AL.auditRows(PRIYA, { from: "", to: "" }).rows.some((r) => r.kind === "mystery-thing"));
const chk = AL.logCheck(AARAV);
check("A9", "the log check: the number of rows, first and last time, and the days between with none", chk.rows === rows().length && chk.first && chk.last && chk.gaps.includes("2026-12-12") && chk.gaps.includes("2026-12-02") && !chk.gaps.includes("2026-12-09") && !chk.gaps.includes("2026-12-01") && !chk.gaps.includes("2026-12-15"), j(chk));
check("A10", "HR's log check counts only the rows HR sees", AL.logCheck(PRIYA).rows === AL.auditRows(PRIYA, { from: "", to: "" }).total && AL.logCheck(PRIYA).rows < chk.rows);
const rowsA = rows().length;
AL.recordAuditView(PRIYA, {});
AL.recordAuditView(AARAV, { from: "2026-12-01", to: "2026-12-05", userId: ROHAN, q: "secret words", kind: "area:Money" });
const viewed = since(rowsA);
check("A11", "opening writes audit-viewed with the filters used, never a result or the words searched", viewed.length === 2 && viewed.every((e) => e.kind === "audit-viewed" && e.userId === null) && viewed[1].detail === "from 2026-12-09 to 2026-12-15" && viewed[0].detail === `from 2026-12-01 to 2026-12-05; person ${ROHAN}; kind area:Money; a text search` && !j(viewed).includes("secret"), j(viewed.map((e) => e.detail)));
check("A12", "the CSV is HR's and the Admin's: audit:view, users:view and reports:export", AL.mayExportAudit(AARAV) && AL.mayExportAudit(PRIYA) && !AL.mayExportAudit(KABIR) && !AL.mayExportAudit(ARJUN) && !AL.auditCsv(KABIR).ok);
const rowsC = rows().length;
const csv = AL.auditCsv(PRIYA, { from: "", to: "" });
const lines = csv.text.replace(/^﻿/, "").trim().split("\r\n");
check("A13", "the CSV has only the rows this viewer sees, filtered, and one audit-exported row", csv.ok && lines[0] === "When,Who,Whom it concerns,Action,Area,Detail" && lines.length === csv.count + 1 && csv.count === AL.auditRows(PRIYA, { from: "", to: "" }).rows.length && !csv.text.includes("Region changed") && since(rowsC).length === 1 && since(rowsC)[0].kind === "audit-exported" && since(rowsC)[0].detail.startsWith(`${csv.count} rows; all dates`), j([lines[0], lines.length, csv.count]));

// ---------- R ----------
section("R  nothing changes or deletes a row");
const snap = snapshot();
AL.auditRows(AARAV, {}); AL.auditRows(PRIYA, { q: "a" }); AL.logCheck(AARAV); RC.catalogFor(AARAV); RC.catalogGroups(AARAV); RV.viewsFor(PRIYA, "headcount"); RP.reportsFor(AARAV);
check("R1", "reading the log, the catalog and the views writes nothing", snapshot() === snap);
const got = AL.auditRows(AARAV, { from: "", to: "" }).rows; got[0].detail = "changed"; got.length = 0; AU.allEvents()[0].detail = "changed";
check("R2", "changing what a read returned changes nothing stored", snapshot() === snap);
const rowsR = box("audit-trail").events;
RC.setReportRecommended(AARAV, "headcount", true); RV.saveView(PRIYA, { reportId: "headcount", name: "z", columns: ["by"] }); RP.reportCsv(PRIYA, "headcount"); AL.auditCsv(AARAV, {}); AL.recordAuditView(AARAV);
const after = box("audit-trail").events;
check("R3", "every new action only appends: the earlier rows are byte-identical", j(after.slice(0, rowsR.length)) === j(rowsR) && after.length > rowsR.length);
check("R4", "no new module offers a way to edit, delete or clear the log", [AL, RC, RV, RS].every((m) => !Object.keys(m).some((k) => /audit/i.test(k) && /delete|remove|edit|update|clear|reset|set/i.test(k))));

console.log(`\nad1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);