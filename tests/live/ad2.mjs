// usage: node ad2.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// AD2: approval workflow settings, notifications, the restored Settings sections and attendance sources (docs/admin-settings.md).
//   P  no new permission (168 in 65 modules); the ten new audit kinds, each in the Admin area
//   W  workflows: the table is the resolver's own list; who may change it; limits; locked kinds; only requests sent afterwards; the resolver
//      reads a request's own rules (days, where it goes, delegation, reminder, comment on reject); reset; history; audit
//   N  notifications: defaults, mandatory ones, the Admin's switch, a person's mutes (theirs alone), the bell mode
//   C  settings sections: defaults, who, checks, the logo, one key each, audit rows without values
//   S  attendance sources: keys, ids, on and off, the dry run, the import and everything it refuses
//   R  reads write nothing
// The clock is 14:00 in India, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number), [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
clock("2026-12-15");

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AL = await import("./js/data/audit-log.js");
const AP = await import("./js/data/approvers.js");
const WF = await import("./js/data/workflow-settings.js");
const NO = await import("./js/data/notification-settings.js");
const CO = await import("./js/data/company-settings.js");
const AS = await import("./js/data/attendance-sources.js");
const AT = await import("./js/data/attendance-store.js");
const LV = await import("./js/data/leave-store.js");
const EX = await import("./js/data/expenses-store.js");
const AR = await import("./js/data/attendance-requests.js");
const SR = await import("./js/data/shift-requests.js");
const VI = await import("./js/data/visits.js");
const SP = await import("./js/data/saved-places.js");
const TR = await import("./js/data/travel.js");
const AD = await import("./js/data/advances.js");
const XT = await import("./js/data/exits.js");
const L = await import("./js/data/locations-store.js");
const CY = await import("./js/data/perf-cycles.js");
const GO = await import("./js/data/perf-goals.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const OTHERS = [PRIYA, KABIR, SNEHA, ROHAN];
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const snapshot = () => j([...mem.entries()].sort());
const events = () => AU.allEvents();
const since = (n) => events().slice(0, events().length - n);
const fresh = (date = "2026-12-15") => { mem.clear(); clock(date); S.getAllUsers(); };
const role = (id) => S.getUser(id).role;
const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r.request ?? r; };
const leave = (id, from) => must(LV.applyLeave(id, { type: "casual", from, to: from, duration: "full", reason: "Family function" }), "leave");
const claim = (id, date) => must(EX.submitExpense(id, { category: "travel", amount: 400, date, reason: "Cab", receipt: "r.pdf" }), "claim");
const routeOf = (r, kind, day) => AP.routeFor({ userId: r.userId, kind, sentOn: r.appliedOn, workflow: r.workflow }, day);
const patchUser = (id, changes) => { const b = box("users"); Object.assign(b.records.find((u) => u.id === id), changes); mem.set("officeos:users", j(b)); };
// every stored key whose text names this id, so "byte for byte the same" covers wherever the record lives
const holding = (id) => j([...mem.entries()].filter(([k, v]) => !k.includes("audit") && v.includes(`"${id}"`)));

// ---------- P ----------
section("P  permissions and audit kinds");
fresh();
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "no new permission: 168 in 65 modules (Admin 168, HR 102, Finance 76, Employee 43, IT 58)", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j(counts));
const KINDS = ["workflow-changed", "workflow-reset", "notification-setting-changed", "notification-prefs-changed", "company-settings-changed", "attendance-source-added", "attendance-source-changed", "attendance-source-key-changed", "attendance-source-removed", "attendance-source-imported"];
check("P2", "the ten new audit kinds have a label and sit in the Admin area", KINDS.every((k) => AU.AUDIT_KINDS.includes(k) && AU.AUDIT_LABEL[k] && AL.areaOf(k) === "Admin"), KINDS.filter((k) => AL.areaOf(k) !== "Admin").join());

// ---------- W ----------
section("W  approval workflows");
const t = WF.workflowTable(AARAV);
check("W1", "the table is the resolver's own list, in its order: every kind, none twice", j(t.map((r) => r.kind)) === j(AP.APPROVAL_KINDS) && t.length === 16 /* PY2 (behaviour; final settlements) */ /* PY1 (behaviour; one-time pay items) */ /* RC1 (behaviour; openings and offers) */);
check("W2", "every kind has a name, what it is, a route and its days", t.every((r) => r.name && r.about && r.route.length && Number.isInteger(r.rules.slaDays)) && j(Object.keys(AP.KIND_INFO)) === j(AP.APPROVAL_KINDS));
check("W3", "untouched: every kind reads the code's defaults, nothing is stored", t.every((r) => r.isDefault && r.rules.slaDays === AP.SLA_DEFAULTS[r.kind] && r.rules.reminderPct === 50 && r.rules.rejectNeedsComment && r.history.length === 0) && box("workflow-settings") === null);
check("W4", "only the Admin sees or saves it: HR, Finance, a manager and an employee can't", OTHERS.every((u) => WF.workflowTable(u) === null && !WF.saveWorkflow(u, "leave", { slaDays: 5 }).ok && !WF.resetWorkflow(u, "leave").ok) && box("workflow-settings") === null);
check("W5", "days from 1 to 15, whole; the reminder from 25 to 90", [0, 16, 2.5, "3", null].every((n) => { const r = WF.saveWorkflow(AARAV, "leave", { slaDays: n }); return !r.ok && r.field === "slaDays"; }) && [24, 91].every((n) => WF.saveWorkflow(AARAV, "leave", { reminderPct: n }).field === "reminderPct") && box("workflow-settings") === null);
check("W6", "who gets it next comes from the kind's own list: Finance for expense claims only", WF.saveWorkflow(AARAV, "leave", { escalateTo: "finance" }).field === "escalateTo" && j(WF.targetsFor("expenses")) === j(["manager", "finance", "admin"]) && WF.saveWorkflow(AARAV, "leave", { escalateTo: "EMP-1042" }).field === "escalateTo");
check("W7", "an unknown kind or field is refused", !WF.saveWorkflow(AARAV, "overtime", { slaDays: 2 }).ok && WF.saveWorkflow(AARAV, "leave", { route: [] }).field === "route");
const n0 = events().length;
check("W8", "appeals and improvement plans are locked, with the reason; a change and a reset are refused and write nothing", ["appeal", "pip", "offer" /* RC1 (behaviour; openings and offers) */, "payitem" /* PY1 (behaviour; one-time pay items) */, "settlement" /* PY2 (behaviour; final settlements) */].every((k) => { const row = t.find((r) => r.kind === k); return row?.locked && row.rules.delegation === false && !WF.saveWorkflow(AARAV, k, { slaDays: 3 }).ok && !WF.saveWorkflow(AARAV, k, { delegation: true }).ok && !WF.resetWorkflow(AARAV, k).ok; }) && t.filter((r) => r.locked).length === 5 && box("workflow-settings") === null && events().length === n0);

fresh("2026-12-08");
const oldLeave = leave(ROHAN, "2026-12-28"), oldRaw = holding(oldLeave.id);
check("W9", "before a first change a request stores no rules", !("workflow" in oldLeave) && oldRaw !== "[]");
let n = events().length;
let r = WF.saveWorkflow(AARAV, "leave", { slaDays: 4, reminderPct: 75 });
check("W10", "a change is kept with who, when, from and to", r.ok && r.changed && (() => { const row = WF.workflowTable(AARAV).find((x) => x.kind === "leave"); return row.rules.slaDays === 4 && !row.isDefault && row.history.length === 1 && row.history[0].by === AARAV && j(row.history[0].from) === j({ slaDays: 2, reminderPct: 50 }) && j(row.history[0].to) === j({ slaDays: 4, reminderPct: 75 }) && row.history[0].at.startsWith("2026-12-08"); })());
check("W11", "one audit row: the kind and what changed", since(n).length === 1 && since(n)[0].kind === "workflow-changed" && since(n)[0].detail === "leave: slaDays 2 to 4, reminderPct 50 to 75", j(since(n)));
check("W12", "the same again writes nothing", WF.saveWorkflow(AARAV, "leave", { slaDays: 4 }).changed === false && since(n).length === 1);
check("W13", "the waiting request isn't touched: what is stored about it is byte for byte the same", holding(oldLeave.id) === oldRaw && !("workflow" in LV.getRequest(oldLeave.id)));
const newLeave = leave(ARJUN, "2026-12-29");
check("W14", "a request sent now stores the rules in force", j(newLeave.workflow) === j({ slaDays: 4, escalateTo: "manager", reminderPct: 75, delegation: true, rejectNeedsComment: true }), j(newLeave.workflow));
// sent Tue 8 Dec: Fri 11 is three working days later, Tue 15 is five
check("W15", "three working days on: the old one has moved up (2 days), the new one hasn't (4 days)", routeOf(oldLeave, "leave", "2026-12-11").escalated?.days === 2 && routeOf(newLeave, "leave", "2026-12-11").escalated === null && AP.routeFor({ userId: ARJUN, kind: "leave", sentOn: "2026-12-08" }, "2026-12-11").escalated !== null);
check("W16", "its reminder is at 75% of 4 days: from the third working day", !routeOf(newLeave, "leave", "2026-12-10").remind && routeOf(newLeave, "leave", "2026-12-11").remind === true);
check("W17", "after its own 4 days it moves up too, and the reminder stops", routeOf(newLeave, "leave", "2026-12-15").escalated?.days === 4 && !routeOf(newLeave, "leave", "2026-12-15").remind);
clock("2026-12-11");
check("W18", "the inbox follows it: Aarav has the old one, not the new one; Sneha has both", (() => { const a = LV.pendingFor(AARAV, "admin").map((x) => x.id), s = LV.pendingFor(SNEHA, role(SNEHA)).map((x) => x.id); return a.includes(oldLeave.id) && !a.includes(newLeave.id) && s.includes(oldLeave.id) && s.includes(newLeave.id); })());
WF.saveWorkflow(AARAV, "leave", { slaDays: 1 });
check("W19", "a later change doesn't reach it either", LV.getRequest(newLeave.id).workflow?.slaDays === 4 && routeOf(LV.getRequest(newLeave.id), "leave", "2026-12-11").escalated === null);

// where a late one goes
fresh("2026-12-08");
WF.saveWorkflow(AARAV, "leave", { escalateTo: "hr" });
const toHr = leave(ROHAN, "2026-12-28");
r = routeOf(toHr, "leave", "2026-12-14");
check("W20", "goes to HR: nobody up the chain, HR and the first approver may decide", r.approverId === null && r.via === "hr" && r.previousId === SNEHA && r.escalated.fromId === SNEHA);
WF.saveWorkflow(AARAV, "leave", { escalateTo: "admin" });
const toAdmin = leave(MEERA, "2026-12-28");
r = routeOf(toAdmin, "leave", "2026-12-14");
check("W21", "goes to an Admin: an active Admin who isn't the person or whoever it was with", r.approverId === AARAV && r.via === "admin" && r.previousId === KABIR && AP.VIA_WORDS.admin === "Admin", j(r));
check("W22", "with no other Admin it falls back to HR", (() => { const x = AP.routeFor({ userId: KABIR, kind: "leave", sentOn: "2026-12-08", workflow: toAdmin.workflow }, "2026-12-14"); return x.previousId === AARAV && x.approverId === null && x.via === "hr"; })());

// delegation
WF.saveWorkflow(AARAV, "leave", { escalateTo: "manager" });
must(AP.setDelegation(SNEHA, { toId: KABIR, from: "2026-12-08", to: "2026-12-20", kinds: "all" }), "delegation");
const may = leave(ROHAN, "2026-12-30");
WF.saveWorkflow(AARAV, "leave", { delegation: false });
const mayNot = leave(ROHAN, "2026-12-31");
check("W23", "delegation allowed: the delegate has it; turned off: the manager keeps the new one", routeOf(may, "leave", "2026-12-08").approverId === KABIR && routeOf(mayNot, "leave", "2026-12-08").approverId === SNEHA && LV.pendingFor(KABIR, "fin").some((x) => x.id === may.id) && !LV.pendingFor(KABIR, "fin").some((x) => x.id === mayNot.id));

// comment on reject
const needs = LV.decideLeave(may.id, KABIR, "fin", "reject", "");
WF.saveWorkflow(AARAV, "leave", { rejectNeedsComment: false });
const free = leave(ROHAN, "2026-12-24");
check("W24", "a rejection needs a comment, unless the rules it was sent with say not", !needs.ok && needs.field === "note" && LV.decideLeave(free.id, SNEHA, role(SNEHA), "reject", "").ok && LV.getRequest(free.id).status === "rejected");

// reset
n = events().length;
const row = () => WF.workflowTable(AARAV).find((x) => x.kind === "leave");
const had = row().history.length;
WF.saveWorkflow(AARAV, "leave", { slaDays: 9 });
r = WF.resetWorkflow(AARAV, "leave");
check("W25", "Reset to default puts every rule back to the code's, keeps the history and writes workflow-reset", r.ok && r.changed && row().isDefault && j(row().rules) === j({ slaDays: AP.SLA_DEFAULTS.leave, escalateTo: "manager", reminderPct: 50, delegation: true, rejectNeedsComment: true }) && row().history[0].reset === true && row().history.length === had + 2 && since(n).length === 2 && since(n)[0].kind === "workflow-reset", j(row()));
check("W26", "after a reset a new request stores the defaults", j(leave(ROHAN, "2026-12-23").workflow) === j(WF.defaultRules("leave")));
check("W27", "other kinds are as they were", WF.workflowTable(AARAV).filter((x) => x.kind !== "leave").every((x) => x.isDefault && !x.history.length) && j(WF.workflowStamp("expenses")) === "{}");
check("W28", "days set before this round (the old approval rules) still count for a kind nobody has changed", AP.setApprovalRules(AARAV, { sla: { visits: 3 } }).ok && WF.currentRules("visits").slaDays === 3 && !WF.workflowTable(AARAV).find((x) => x.kind === "visits").isDefault);

// every kind's store keeps the rules
fresh("2026-12-08");
for (const k of AP.APPROVAL_KINDS.filter((x) => !WF.lockReason(x))) must(WF.saveWorkflow(AARAV, k, { slaDays: 7, rejectNeedsComment: false }), k);
const is7 = (x) => x?.workflow?.slaDays === 7;
const exp = claim(ROHAN, "2026-12-07");
check("W29", "leave, an expense claim, a trip, an advance and a resignation keep them", is7(leave(ROHAN, "2026-12-28")) && is7(exp)
  && is7(must(TR.requestTrip(ARJUN, { purpose: "Client workshop", from: "Pune", to: "Mumbai", start: "2026-12-15", end: "2026-12-17", mode: "train", lines: { travel: 2000, stay: 0, allowance: 0, other: 0 }, advance: 0 }), "trip"))
  && is7(must(AD.requestAdvance(ARJUN, { amount: 4000, reason: "Site survey in Nashik" }), "advance")) && is7(must(XT.requestExit(ROHAN, { reason: "Health", lastDay: "2027-01-10" }), "exit")));
const visit = must(VI.requestVisit(ROHAN, { kind: "client", siteName: "Acme Corp, Pune", purpose: "Quarterly review with the client", address: "Baner Road, Pune", fromDate: "2026-12-22", toDate: "2026-12-22" }), "visit");
const shift = must(SR.requestShiftChange(ARJUN, { type: "change", date: "2026-12-16", shiftId: "SH-2", reason: "Family function in the evening" }), "shift");
L.setHomeEligible(AARAV, ROHAN, true);
must(SP.saveCapture(ROHAN, "home", { lat: 12.9, lng: 77.6, accuracyM: 10 }), "capture");
const place = must(SP.requestPlaceChange(ROHAN, SP.homePlaceOf(ROHAN)?.id ?? "home", "Moved house last week"), "place");
check("W30", "a visit, a shift change and a location change keep them", is7(visit) && is7(shift) && is7(place));
const routes = [() => VI.visitRoute(ROHAN, visit), () => SR.shiftRoute(shift), () => SP.placeRoute(place), () => TR.tripRoute(TR.allTrips()[0]), () => AD.advanceRoute(AD.allAdvances()[0]), () => XT.exitRoute(XT.getExitRequest("RS-1"))];
const six = () => routes.map((f) => { try { return f(); } catch { return { approverId: null, escalated: "no route" }; } });
const firstDay = six().every((x) => x.approverId === SNEHA && !x.remind);
clock("2026-12-15");
check("W31", "their routes read them: none has moved up after five working days, every one reads due soon", firstDay && six().every((x) => x.escalated === null && x.remind === true), j(six().map((x) => [x.escalated, x.remind])));
check("W32", "and their rejections need no comment", [VI.decideVisit(SNEHA, visit.id, "rejected", ""), SR.decideShiftChange(SNEHA, shift.id, "reject", ""), SP.decidePlaceChange(SNEHA, place.id, "reject", ""), TR.decideTrip("TR-1", SNEHA, "reject", ""), AD.decideAdvance("AD-1", SNEHA, "reject", ""), XT.decideExit("RS-1", SNEHA, "reject", ""), EX.decideExpense(exp.id, SNEHA, role(SNEHA), "reject", "")].every((x) => x.ok));
const hire = (name, email) => must(S.addUser(AARAV, { name, email, department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: "1 Dec 2026", employmentType: "Full-time", reportingManagerId: SNEHA }), name) && S.getAllUsers().find((u) => u.name === name).id;
const FIXER = hire("Ravi Menon", "ravi.menon@northwind.com");
AT.writeShiftCheckIn(FIXER, "2026-12-14", "09:52", "office"); AT.writeShiftCheckOut(FIXER, "2026-12-14", "18:40");
const asked = AR.requestDayFix(FIXER, { date: "2026-12-14", kind: "late-arrival", checkIn: "09:25", reason: "Forgot to punch at the gate" }), fix = asked.record, fixWhy = asked.error;
check("W33", "a day fix keeps them, and its rejection needs no comment", is7(fix) && AR.fixRoute(fix).approverId === SNEHA && AR.decideDayFix(SNEHA, fix.id, "reject", "").ok, fixWhy);
const P4 = (a, b, c, d, e, f, g, h) => ({ goals: { from: a, to: b }, self: { from: c, to: d }, manager: { from: e, to: f }, results: { from: g, to: h } });
const CYCLE = { name: "Half year to March 2027", start: "2026-10-01", end: "2027-03-31", phases: P4("2026-12-01", "2026-12-20", "2027-01-04", "2027-01-15", "2027-01-18", "2027-01-29", "2027-02-01", "2027-02-05"), audience: "everyone", scale: CY.DEFAULT_SCALE.map((s) => ({ ...s })), competencies: CY.DEFAULT_COMPETENCIES.map((c) => ({ ...c })) };
const goalCheck = () => {
  const cyc = CY.saveCycle(PRIYA, CYCLE);
  if (!cyc.ok) return cyc.error;
  const cid = (cyc.cycle ?? cyc.record).id, op = CY.openCycle(PRIYA, cid);
  if (!op.ok) return op.error;
  const g = GO.createGoal(ROHAN, { type: "individual", cycleId: cid, title: "Cut page load time", description: "", weight: 40, measure: { kind: "number", target: 4, unit: "pages" }, startOn: "2026-12-08", dueOn: "2027-03-01", alignedTo: null });
  if (!g.ok) return g.error;
  const [key] = [...mem.entries()].find(([, v]) => v.includes("Cut page load time") && !v.includes("AU-")) ?? [], last = () => JSON.parse(mem.get(key)).list.at(-1);
  if ("workflow" in last()) return "a draft keeps rules";
  const sent = GO.sendGoal(ROHAN, last().id);
  if (!sent.ok) return sent.error;
  if (!is7(last())) return "sent without rules";
  const back = GO.decideGoal(SNEHA, last().id, "changes", "");
  return back.ok ? "" : back.error;
};
const goalWhy = goalCheck();
check("W34", "a goal has no rules as a draft and keeps them when it is sent; asking for changes needs no comment", goalWhy === "", goalWhy);

// ---------- N ----------
section("N  notifications");
fresh();
const E = NO.NOTIFICATION_EVENTS, LOCKED = E.filter((e) => e.locked).map((e) => e.id), FREE = E.filter((e) => !e.locked).map((e) => e.id);
check("N1", "untouched: everything is on, the bell lists, nothing is stored", E.every((e) => NO.bellOn(ROHAN, e.id)) && NO.bellMode(ROHAN) === "list" && box("notification-settings") === null && NO.eventsFor(AARAV).every((e) => e.bell));
check("N2", "mandatory: waiting approvals, security, checklist tasks and requests that moved up", j(LOCKED) === j(["approvals", "security", "checklist-tasks", "escalations", "hiring-approvals" /* RC1 (behaviour; openings and offers) */, "settlement-waiting" /* PY2 (behaviour; final settlements) */]) && FREE.length === 14 /* PY2 (behaviour; settlement approved, payment failed) */ /* RC1 (behaviour; openings and offers) */);
check("N3", "the Admin can't turn a mandatory one off, whatever is stored", LOCKED.every((id) => !NO.setEventBell(AARAV, id, false).ok) && box("notification-settings") === null && (() => { mem.set("officeos:notification-settings", j({ version: 1, events: { approvals: { bell: false, locked: false } }, channels: ["bell"] })); const on = NO.bellOn(ROHAN, "approvals"); mem.delete("officeos:notification-settings"); return on; })());
check("N4", "only the Admin changes them: HR, Finance, a manager and an employee can't", OTHERS.every((u) => NO.eventsFor(u) === null && !NO.setEventBell(u, "tasks", false).ok) && box("notification-settings") === null);
n = events().length;
r = NO.setEventBell(AARAV, "announcements", false);
check("N5", "the Admin turns announcements off: nobody's bell has them, the rest stay", r.changed && [AARAV, PRIYA, ROHAN].every((u) => !NO.bellOn(u, "announcements") && NO.bellOn(u, "tasks")));
check("N6", "the stored shape: every event with bell and locked, channels: bell only", (() => { const b = box("notification-settings"); return b.version === 1 && j(Object.keys(b.events)) === j(E.map((e) => e.id)) && b.events.announcements.bell === false && b.events.approvals.locked === true && j(b.channels) === j(["bell"]) && b.setBy === AARAV; })());
check("N7", "one audit row, and none for the same again", since(n).length === 1 && since(n)[0].kind === "notification-setting-changed" && since(n)[0].detail === "announcements: bell off" && NO.setEventBell(AARAV, "announcements", false).changed === false && since(n).length === 1);
check("N8", "turning it on again brings it back", NO.setEventBell(AARAV, "announcements", true).changed && NO.bellOn(ROHAN, "announcements"));
n = events().length;
check("N9", "Rohan mutes surveys: that bell leaves them out, nobody else's does", NO.setMuted(ROHAN, "surveys", true).changed && !NO.bellOn(ROHAN, "surveys") && [AARAV, PRIYA, SNEHA, ARJUN].every((u) => NO.bellOn(u, "surveys")) && NO.bellOn(ROHAN, "tasks"));
check("N10", "kept under their own key, audited as their own", j(box(`notification-prefs:${ROHAN}`)) === j({ version: 1, muted: ["surveys"], bellMode: "list" }) && box(`notification-prefs:${ARJUN}`) === null && since(n).length === 1 && since(n)[0].kind === "notification-prefs-changed" && since(n)[0].userId === ROHAN);
check("N11", "nobody mutes a mandatory one, whatever is stored", LOCKED.every((id) => !NO.setMuted(ROHAN, id, true).ok) && (() => { mem.set(`officeos:notification-prefs:${ARJUN}`, j({ version: 1, muted: ["approvals", "escalations"], bellMode: "list" })); const ok = NO.bellOn(ARJUN, "approvals") && NO.bellOn(ARJUN, "escalations"); mem.delete(`officeos:notification-prefs:${ARJUN}`); return ok; })());
check("N12", "counts instead of a list, for them alone; another mode is refused", NO.setBellMode(ROHAN, "count").changed && NO.bellMode(ROHAN) === "count" && NO.bellMode(ARJUN) === "list" && !NO.setBellMode(ROHAN, "loud").ok);
check("N13", "their page says what the Admin turned off and what they muted", (() => { NO.setEventBell(AARAV, "tasks", false); const m = NO.myNotifications(ROHAN); return m.events.find((e) => e.id === "tasks").off && m.events.find((e) => e.id === "surveys").muted && m.bellMode === "count" && !NO.bellOn(ROHAN, "tasks"); })());
check("N14", "unmuted, it comes back", NO.setMuted(ROHAN, "surveys", false).changed && NO.bellOn(ROHAN, "surveys"));
check("N15", "an unknown notification is never on and can't be set", !NO.bellOn(ROHAN, "sms") && !NO.setMuted(ROHAN, "sms", true).ok && !NO.setEventBell(AARAV, "sms", false).ok && !NO.setMuted("EMP-9999", "surveys", true).ok);

// ---------- C ----------
section("C  settings sections");
fresh();
const CKEYS = ["company-settings", "format-settings", "security-settings"];
check("C1", "untouched: the defaults, nothing stored", CO.SECTION_KEYS.every((k) => CO.sectionSettings(k).setBy === null) && CO.sectionSettings("formats").currency === "INR" && CO.sectionSettings("formats").fyStart === "april" && CO.sectionSettings("security").minPassword === 10 && CO.sectionSettings("security").lockAfter === 5 && CO.sectionSettings("details").logo === null && !CKEYS.some(box));
check("C2", "only the Admin saves them", [...OTHERS, "EMP-9999"].every((u) => !CO.saveSection(u, "details", { shortName: "X" }).ok && !CO.saveSection(u, "formats", { currency: "USD" }).ok && !CO.saveSection(u, "security", { lockAfter: 3 }).ok) && !CKEYS.some(box));
n = events().length;
r = CO.saveSection(AARAV, "details", { shortName: "  Acme   IN ", address: "12 Baner Road, Pune" });
check("C3", "company details: spaces tidied, who and when kept", r.changed && CO.sectionSettings("details").shortName === "Acme IN" && CO.sectionSettings("details").setBy === AARAV && box("company-settings").values.address === "12 Baner Road, Pune");
check("C4", "one audit row with the fields' names, never their values", since(n).length === 1 && since(n)[0].kind === "company-settings-changed" && since(n)[0].detail === "details: shortName, address" && !/Acme|Baner/.test(j(since(n))));
check("C5", "each section has its own key", CO.saveSection(AARAV, "formats", { weekStart: "sunday", currency: "USD" }).changed && CO.saveSection(AARAV, "security", { idleMinutes: 15, twoFactor: true }).changed && box("format-settings").values.weekStart === "sunday" && box("security-settings").values.twoFactor === true && box("company-settings").values.currency === undefined);
check("C6", "every section writes its audit row", since(n).length === 3 && since(n).every((e) => e.kind === "company-settings-changed"));
check("C7", "what isn't allowed is refused, with its field", CO.saveSection(AARAV, "details", { shortName: "<b>" }).field === "shortName" && CO.saveSection(AARAV, "details", { idPrefix: "E P" }).field === "idPrefix" && CO.saveSection(AARAV, "formats", { currency: "XXX" }).field === "currency" && CO.saveSection(AARAV, "security", { minPassword: 5 }).field === "minPassword" && CO.saveSection(AARAV, "security", { idleMinutes: 7 }).field === "idleMinutes" && !CO.saveSection(AARAV, "modules", {}).ok && CO.saveSection(AARAV, "formats", { payroll: 1 }).field === "payroll");
check("C8", "a refused field saves nothing of the rest; the same values write nothing", !CO.saveSection(AARAV, "formats", { weekStart: "monday", currency: "XXX" }).ok && CO.sectionSettings("formats").weekStart === "sunday" && CO.saveSection(AARAV, "formats", { weekStart: "sunday" }).changed === false);
const png = new Uint8Array(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64"));
const logo = CO.checkLogo("logo.png", png), html = CO.checkLogo("logo.png", new TextEncoder().encode("<html>hello</html>"));
const big = new Uint8Array(1024 * 1024 + 1); big.set(png);
check("C9", "a logo: a real JPG or PNG of at most 1 MB", logo.ok && logo.logo.data.startsWith("data:image/png;base64,") && !html.ok && !CO.checkLogo("logo.png", big).ok && !CO.checkLogo("logo.svg", new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>")).ok, logo.error);
n = events().length;
check("C10", "saved and removed; its data never reaches the audit trail", CO.saveSection(AARAV, "details", { logo: logo.logo }).changed && CO.sectionSettings("details").logo.name === "logo.png" && CO.saveSection(AARAV, "details", { logo: null }).changed && CO.sectionSettings("details").logo === null && since(n).length === 2 && !/base64|iVBOR/.test(j(since(n))));
check("C11", "a logo that isn't one is refused by the save itself", ["data:text/html;base64,AAAA", "javascript:alert(1)"].every((data) => CO.saveSection(AARAV, "details", { logo: { name: "x.png", mime: "image/png", data } }).field === "logo") && CO.saveSection(AARAV, "details", { logo: { name: "x.svg", mime: "image/svg+xml", data: "data:image/svg+xml;base64,AAAA" } }).field === "logo");

// ---------- S ----------
section("S  attendance sources");
fresh();
const list = () => box("attendance-sources").list;
check("S1", "only the Admin: HR, Finance, a manager and an employee get nothing", (await Promise.all(OTHERS.map((u) => AS.addSource(u, { name: "Gate", kind: "kiosk" })))).every((x) => !x.ok) && OTHERS.every((u) => AS.sourcesFor(u) === null) && box("attendance-sources") === null);
check("S2", "untouched: web check-in alone, always on, nothing stored", (() => { const l = AS.sourcesFor(AARAV); return l.length === 1 && l[0].id === "web" && l[0].enabled && l[0].builtIn; })() && box("attendance-sources") === null);
n = events().length;
const gate = await AS.addSource(AARAV, { name: "Front gate", kind: "biometric", officeId: null, mappingBy: "code", mappingNote: "Printed on the card" });
check("S3", "a device's key comes back once; only its hash is stored", gate.ok && /^[0-9a-f]{64}$/.test(gate.key) && !snapshot().includes(gate.key) && /^[0-9a-f]{64}$/.test(list()[0].keyHash) && !("keyHash" in gate.record) && !("keyHash" in AS.sourcesFor(AARAV)[1]) && AS.sourcesFor(AARAV)[1].hasKey);
check("S4", "the stored shape", j(Object.keys(list()[0]).sort()) === j(["id", "name", "kind", "officeId", "mapping", "enabled", "keyHash", "lastSyncAt", "lastError", "createdAt", "createdBy", "removedAt", "imports"].sort()) && list()[0].lastSyncAt === null && j(list()[0].mapping) === j({ by: "code", note: "Printed on the card" }), j(list()[0]));
check("S5", "its audit row has no key and no hash", since(n).length === 1 && since(n)[0].kind === "attendance-source-added" && !j(since(n)).includes(gate.key) && !j(since(n)).includes(list()[0].keyHash));
check("S6", "a name used twice, no name, an unknown kind or office: refused", (await AS.addSource(AARAV, { name: "front GATE", kind: "kiosk" })).field === "name" && (await AS.addSource(AARAV, { name: "", kind: "kiosk" })).field === "name" && (await AS.addSource(AARAV, { name: "Door", kind: "web" })).field === "kind" && (await AS.addSource(AARAV, { name: "Door", kind: "kiosk", officeId: "OF-99" })).field === "officeId");
const [two, three] = await Promise.all([AS.addSource(AARAV, { name: "Month file", kind: "file" }), AS.addSource(AARAV, { name: "Lobby QR", kind: "kiosk" })]);
check("S7", "two made at the same moment: both kept, each with its own id", list().length === 3 && new Set(list().map((s) => s.id)).size === 3 && two.record.id !== three.record.id);
check("S8", "a file source and an office network have no key", !("key" in two) && !two.record.hasKey && !(await AS.newKey(AARAV, two.record.id)).ok && (await AS.addSource(AARAV, { name: "Office Wi-Fi", kind: "network" })).record.hasKey === false);
const h0 = list()[0].keyHash, k2 = await AS.newKey(AARAV, gate.record.id);
check("S9", "a new key replaces the old one, shown once", k2.ok && k2.key !== gate.key && list()[0].keyHash !== h0 && !snapshot().includes(k2.key) && events()[0].kind === "attendance-source-key-changed");
check("S10", "renamed, turned off, audited; web check-in can't be changed", AS.changeSource(AARAV, gate.record.id, { name: "Main gate", enabled: false }).changed && AS.sourcesFor(AARAV)[1].name === "Main gate" && !AS.sourcesFor(AARAV)[1].enabled && events()[0].kind === "attendance-source-changed" && !AS.changeSource(AARAV, "web", { enabled: false }).ok && AS.changeSource(AARAV, gate.record.id, { name: "Main gate" }).changed === false);
const lastId = list().at(-1).id;
check("S11", "removed: gone from the list, kept in the store without its hash, its id never used again", AS.removeSource(AARAV, lastId).ok && events()[0].kind === "attendance-source-removed" && !AS.sourcesFor(AARAV).some((s) => s.id === lastId) && (() => { const s = list().find((x) => x.id === lastId); return Boolean(s.removedAt) && s.keyHash === null && !s.enabled; })() && (await AS.addSource(AARAV, { name: "Office Wi-Fi", kind: "network" })).record.id !== lastId);

// the import: a new joiner with nothing recorded
const FILE = two.record.id, csv = (text) => ({ name: "days.csv", bytes: new TextEncoder().encode(text) }), HEAD = "Employee,Date,Time,In/Out\r\n";
const NILA = hire("Nila Das", "nila.das@northwind.com");   // nothing recorded yet
const good = HEAD + `${NILA},2026-12-10,09:28,In\r\n${NILA},2026-12-10,18:35,Out\r\n${NILA},11-12-2026,9:31 AM,in\r\n`;
AT.monthFor(NILA, 2026, 12);   // the lists the app seeds on their first read (attendance, shifts, leave) are there before the snapshot
const before = snapshot(), keysBefore = [...mem.keys()];
let p = await AS.previewImport(AARAV, FILE, csv(good));
check("S13", "the dry run says what it would add and writes nothing at all", p.ok && p.days.length === 2 && p.problems.length === 0 && p.rows === 3 && p.days[0].in === "09:28" && p.days[0].out === "18:35" && p.days[1].out === null && snapshot() === before, j([...mem.keys()].filter((k) => !keysBefore.includes(k))));
check("S14", "nothing is added without a check, or with another file's", !(await AS.applyImport(AARAV, FILE, csv(good))).ok && !(await AS.applyImport(AARAV, FILE, csv(good + `${NILA},2026-12-11,18:30,Out\r\n`), p.token)).ok && snapshot() === before);
n = events().length;
r = await AS.applyImport(AARAV, FILE, csv(good), p.token);
const d1 = AT.storedRecord(NILA, "2026-12-10"), d2 = AT.storedRecord(NILA, "2026-12-11");
check("S15", "added as normal attendance, tagged with the source", r.ok && r.added === 2 && d1?.checkIn === "09:28" && d1.checkOut === "18:35" && d1.checkInSource === `import:${FILE}` && d1.checkOutSource === `import:${FILE}` && d2.checkIn === "09:31" && d2.checkOut === null && d1.source === "punch", j([r, d1]));
check("S16", "the record says the Admin imported it, not that the person checked in", d1?.history.every((h) => h.byUserId === AARAV && h.note === "Imported from Month file") && AT.dayFor(NILA, "2026-12-10").checkIn === "09:28");
check("S17", "one audit row with counts; the source keeps the import, its last sync stays empty", since(n).length === 1 && since(n)[0].kind === "attendance-source-imported" && /2 days for 1 person/.test(since(n)[0].detail) && (() => { const s = AS.sourcesFor(AARAV).find((x) => x.id === FILE); return s.imports.length === 1 && s.imports[0].days === 2 && s.lastSyncAt === null; })(), j(since(n)));
const kept = j(d1);
p = await AS.previewImport(AARAV, FILE, csv(HEAD + `${NILA},2026-12-10,08:00,In\r\n${NILA},2026-12-11,09:00,In\r\n${NILA},2026-12-11,18:00,Out\r\n`));
check("S18", "a recorded day is refused and never overwritten", p.ok && p.days.length === 0 && p.problems.length === 3 && /already recorded/.test(p.problems[0].text) && !(await AS.applyImport(AARAV, FILE, csv(HEAD + `${NILA},2026-12-10,08:00,In\r\n`), p.token)).ok && j(AT.storedRecord(NILA, "2026-12-10")) === kept, j(p));
p = await AS.previewImport(AARAV, FILE, csv(HEAD + `EMP-9999,2026-12-14,09:00,In\r\n${NILA},31-02-2026,09:00,In\r\n${NILA},2026-12-14,25:00,In\r\n${NILA},2026-12-14,09:00,Enter\r\n${NILA},2026-12-14,09:00,In\r\n${NILA},2026-12-14,09:05,In\r\n`));
check("S19", "an unknown employee, a date, a time, a direction and a second In are named by row", p.ok && j(p.problems.map((x) => x.row)) === j([2, 3, 4, 5, 7]) && /no employee/.test(p.problems[0].text) && p.days.length === 1, j(p.problems));
const why = async (text) => { const x = await AS.previewImport(AARAV, FILE, csv(HEAD + text)); return x.ok && x.days.length === 0 ? x.problems[0]?.text ?? "" : `LET IN ${j(x)}`; };
for (const [k, label, re, text] of [
  ["a", "a day still to come", /hasn't happened/, `${NILA},2026-12-16,09:00,In\r\n`], ["b", "before the joining date", /wasn't working/, `${NILA},2026-11-30,09:00,In\r\n`],
  ["c", "a weekend", /day off/, `${NILA},2026-12-12,09:00,In\r\n`], ["d", "an Out alone", /no In/, `${NILA},2026-12-14,18:00,Out\r\n`],
  ["e", "an Out before the In", /before the In/, `${NILA},2026-12-14,18:00,In\r\n${NILA},2026-12-14,09:00,Out\r\n`], ["f", "a time later today", /time hasn't happened/, `${NILA},2026-12-15,14:01,In\r\n`],
  ["g", "your own day", /your own/, `${AARAV},2026-12-14,09:00,In\r\n`]]) { const w = await why(text); check(`S20${k}`, `refused: ${label}`, re.test(w), w); }
check("S21", "a file without the columns, an empty one or a picture is refused", !(await AS.previewImport(AARAV, FILE, csv("Name,When\r\na,b\r\n"))).ok && !(await AS.previewImport(AARAV, FILE, csv(HEAD))).ok && !(await AS.previewImport(AARAV, FILE, { name: "x.png", bytes: png })).ok);
const one = csv(HEAD + `${NILA},2026-12-14,09:20,In\r\n`);
p = await AS.previewImport(AARAV, FILE, one);
AS.changeSource(AARAV, FILE, { enabled: false });
check("S22", "a source that is off takes nothing, even with a good check in hand", p.days?.length === 1 && !(await AS.previewImport(AARAV, FILE, one)).ok && !(await AS.applyImport(AARAV, FILE, one, p.token)).ok && AT.storedRecord(NILA, "2026-12-14") === null);
AS.changeSource(AARAV, FILE, { enabled: true });
AT.writeShiftCheckIn(NILA, "2026-12-14", "09:00", "office", null);
check("S23", "someone checked in between the check and the import: refused, their time stays", !(await AS.applyImport(AARAV, FILE, one, p.token)).ok && AT.storedRecord(NILA, "2026-12-14").checkIn === "09:00");
check("S24", "a device source takes no file; HR can't import", !(await AS.previewImport(AARAV, gate.record.id, csv(good))).ok && !(await AS.previewImport(PRIYA, FILE, csv(good))).ok);
const today = csv(HEAD + `${NILA},2026-12-15,09:10,In\r\n`);
p = await AS.previewImport(AARAV, FILE, today);
await AS.applyImport(AARAV, FILE, today, p.token);
check("S25", "today's counts: each source its own", AS.sourcesFor(AARAV).find((s) => s.id === FILE).today.in === 1 && AS.sourcesFor(AARAV)[0].today.in === AT.recordsOn("2026-12-15").filter((x) => x.checkIn).length - 1, j(p));
patchUser(ARJUN, { employeeCode: "C-77", status: "inactive" });
AS.changeSource(AARAV, FILE, { mappingBy: "code" });
check("S26", "matched by employee code when the source says so; an inactive person is refused", /inactive/.test(await why("c-77,2026-12-14,09:00,In\r\n")) && /this code/.test(await why(`${NILA},2026-12-14,09:00,In\r\n`)));

// ---------- R ----------
section("R  reads write nothing");
const still = snapshot();
WF.workflowTable(AARAV); WF.workflowTable(ROHAN); WF.workflowStamp("leave"); NO.eventsFor(AARAV); NO.myNotifications(ROHAN); NO.bellOn(ROHAN, "tasks"); CO.SECTION_KEYS.forEach(CO.sectionSettings); AS.sourcesFor(AARAV); await AS.previewImport(AARAV, FILE, csv(good));
check("R1", "every read of the four settings and the dry run leave storage as it was", snapshot() === still);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);