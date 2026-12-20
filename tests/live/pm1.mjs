// usage: node pm1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// PM1: review cycles, goals, 1:1s, feedback and self-reviews (docs/performance-1.md).
//   P  performance:manage (167 in 64 modules) and who holds it; the audit kinds and their words; the approval kind and its SLA
//   C  cycles: the form's rules, draft, open, closed (read only), one open cycle a person at a time, who is included, joiners, phases
//   G  goals: drafts, sending, the manager's decision, suggestions, weights, after goal setting closes, progress, health, alignment, who sees what
//   E  the resolver: a delegate and an escalated goal; one line a goal
//   O  1:1s: the two people only; private notes in their own box; actions; the cadence and its reminder
//   F  feedback: who reads it, public praise, hiding, requests; the audit rows
//   R  self-reviews: draft, submit, lock, asking to reopen, who reads what, the reminder
//   T  the three reports: scope, counts, no words; the search finds only your own goals
//   L  the manager's manager reads nothing; the colour is never stored and moves with the day
//   W  reads write nothing; the audit rows carry no words; no stored person is rewritten
// The clock is a fixed instant (18:00 UTC), the same date in India, UTC and Los Angeles except that India is past midnight: every local day is read back.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const day = (iso) => { const [y, m, d] = iso.split("-").map(Number); NOW = RealDate.UTC(y, m - 1, d, 18, 0); };
day("2026-12-11");
const TODAY = "2026-12-11";

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AP = await import("./js/data/approvers.js");
const CY = await import("./js/data/perf-cycles.js");
const GO = await import("./js/data/perf-goals.js");
const OO = await import("./js/data/one-on-ones.js");
const FB = await import("./js/data/feedback.js");
const SR = await import("./js/data/self-reviews.js");
const RM = await import("./js/data/reminders.js");
const RP = await import("./js/data/reports.js");
const SD = await import("./js/data/search-data.js");
const RE = await import("./js/data/reporting.js");
const HO = await import("./js/data/holidays.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const j = (v) => JSON.stringify(v);
const snapshot = () => j([...mem.entries()].sort());
const raw = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const put = (k, v) => mem.set(`officeos:${k}`, j(v));

const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105", DIVYA = "EMP-1061";
const EVERYONE = [AARAV, PRIYA, KABIR, ANANYA, MEERA, SNEHA, ROHAN, ARJUN, "EMP-1088"];
const usersAtStart = j(S.getAllUsers());

// ---------- P ----------
const perms = PM.ALL_PERMISSIONS, mods = Object.keys(PM.PERMISSIONS), R = RO.ROLES;
check("P1", "173 permissions in 67 modules", perms.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ && mods.length === 67, `${perms.length}/${mods.length}`);
check("P2", "performance has one permission, manage, held by HR and the Admin only", j(PM.PERMISSIONS.performance) === j(["manage"]) && R.hr.permissions.includes("performance:manage") && R.admin.permissions.includes("performance:manage") && [R.fin, R.emp, R.it].every((r) => !r.permissions.some((p) => p.startsWith("performance:"))));
check("P3", "Admin 168, HR 102, Finance 76, Employee 43, IT 58", j([R.admin, R.hr, R.fin, R.emp, R.it].map((r) => r.permissions.length)) === j([168 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */, 102, 76, 43, 58]), j([R.admin, R.hr, R.fin, R.emp, R.it].map((r) => r.permissions.length)));
check("P4", "not overridable", !RO.OVERRIDABLE.some((p) => p.startsWith("performance:")));
const KINDS = AU.AUDIT_KINDS.filter((k) => /^(perf-cycle|goal|oneonone|feedback|self-review)-/.test(k));
check("P5", "every new audit kind has words (27)", KINDS.length === 27 && KINDS.every((k) => Boolean(AU.AUDIT_LABEL[k])), `${KINDS.length}`);
check("P6", "the resolver has the kind goal, 3 working days", AP.APPROVAL_KINDS.includes("goal") && AP.SLA_DEFAULTS.goal === 3 && AP.KIND_WORDS.goal === "Goals");
check("P7", "the seed: Sneha leads Rohan and Arjun, Kabir leads Meera", RE.managerOf(ROHAN) === SNEHA && RE.managerOf(ARJUN) === SNEHA && RE.managerOf(MEERA) === KABIR && RE.managerOf(KABIR) === AARAV);

// ---------- C: cycles ----------
const P4 = (a, b, c, d, e, f, g, h) => ({ goals: { from: a, to: b }, self: { from: c, to: d }, manager: { from: e, to: f }, results: { from: g, to: h } });
const base = () => ({ name: "Half year to March 2027", start: "2026-10-01", end: "2027-03-31", phases: P4("2026-12-01", "2026-12-20", "2027-01-04", "2027-01-15", "2027-01-18", "2027-01-29", "2027-02-01", "2027-02-05"), audience: "everyone", scale: CY.DEFAULT_SCALE.map((s) => ({ ...s })), competencies: CY.DEFAULT_COMPETENCIES.map((c) => ({ ...c })) });
check("C1", "nothing is stored until HR saves: five ratings and six competencies are shipped", raw("perf-cycles") === null && CY.DEFAULT_SCALE.length === 5 && CY.DEFAULT_COMPETENCIES.length === 6 && CY.allCycles(PRIYA).length === 0);
check("C2", "only performance:manage saves one or lists them", [ROHAN, SNEHA, KABIR].every((u) => !CY.saveCycle(u, base()).ok && CY.allCycles(u) === null) && raw("perf-cycles") === null);
const no = (change, field) => { const b = base(); change(b); const r = CY.saveCycle(PRIYA, b); return !r.ok && (!field || r.field === field); };
check("C3", "the form: a name, dates in order, a phase inside, phases one after the other", no((b) => { b.name = "x"; }, "name") && no((b) => { b.end = b.start; }, "end") && no((b) => { b.phases.goals.from = "2026-09-01"; }, "goals-from") && no((b) => { b.phases.self.from = "2026-12-20"; }, "self-from") && no((b) => { b.phases.manager.to = "2027-01-01"; }, "manager-to"));
check("C4", "five ratings with a label, 1 to 12 competencies without doubles", no((b) => { b.scale[2].label = ""; }, "scale-3") && no((b) => { b.scale.pop(); }, "scale") && no((b) => { b.competencies = []; }, "competencies") && no((b) => { b.competencies[1].name = b.competencies[0].name; }, "competency-1") && no((b) => { b.audience = "NOPE"; }, "audience"));
const c1f = base(); c1f.scale[4].label = "Exceptional"; c1f.competencies.push({ name: "Customer focus", description: "Puts the customer first." });
const c1 = CY.saveCycle(PRIYA, c1f);
check("C5", "saved as a draft, PC-1, with the renamed rating and a seventh competency", c1.ok && c1.id === "PC-1" && c1.record.status === "draft" && c1.record.scale[4].label === "Exceptional" && c1.record.competencies[6].id === "customer-focus", j(c1));
check("C6", "a draft is nobody's cycle yet", EVERYONE.every((u) => CY.cycleFor(u) === null && CY.cyclesOf(u).length === 0));
check("C7", "opened by HR: everyone active is in, the inactive person isn't", !CY.openCycle(SNEHA, "PC-1").ok && CY.openCycle(PRIYA, "PC-1").ok && EVERYONE.every((u) => CY.cycleFor(u)?.id === "PC-1") && CY.cycleFor(DIVYA) === null && !CY.participantsOf(CY.getCycle("PC-1")).some((u) => u.id === DIVYA));
const second = { ...base(), name: "Engineering only", audience: "ENG" };
const c2 = CY.saveCycle(PRIYA, second);
check("C8", "a second open cycle for the same person in the same period is refused", c2.ok && !CY.openCycle(PRIYA, c2.id).ok && /already open/.test(CY.openCycle(PRIYA, c2.id).error) && CY.getCycle(c2.id).status === "draft");
check("C9", "in a later period it may be open too, and can't be moved back over the first", CY.saveCycle(PRIYA, { ...second, id: c2.id, start: "2027-04-01", end: "2027-09-30", phases: P4("2027-04-01", "2027-04-20", "2027-07-01", "2027-07-10", "2027-07-12", "2027-07-20", "2027-07-22", "2027-07-30") }).ok && CY.openCycle(PRIYA, c2.id).ok && !CY.saveCycle(PRIYA, { ...second, id: c2.id }).ok);
const depts = new Set(S.getAllUsers().filter((u) => u.department === "ENG" && u.status !== "inactive").map((u) => u.id));
check("C10", "a department's cycle holds that department only", CY.participantsOf(CY.getCycle(c2.id)).length === depts.size && CY.participantsOf(CY.getCycle(c2.id)).every((u) => depts.has(u.id)) && !CY.isIncluded(CY.getCycle(c2.id), S.getUser(PRIYA)));
check("C11", "a person works in the cycle that runs today, not the next one", CY.cycleFor([...depts][0]).id === "PC-1");
check("C12", "open: the dates may move, the audience and the competencies may not", !CY.saveCycle(PRIYA, { ...c1f, id: "PC-1", audience: "ENG" }).ok && !CY.saveCycle(PRIYA, { ...CY.getCycle("PC-1"), competencies: CY.DEFAULT_COMPETENCIES }).ok && CY.saveCycle(PRIYA, { ...CY.getCycle("PC-1"), name: "Half year to March" }).ok);
const cyc = CY.getCycle("PC-1");
check("C13", "the phase follows the day", j(["2026-11-30", "2026-12-01", "2026-12-20", "2026-12-25", "2027-01-04", "2027-01-20", "2027-02-03", "2027-03-01"].map((d) => CY.phaseOn(cyc, d))) === j([null, "goals", "goals", null, "self", "manager", "results", null]));
const joiner = { ...S.getUser(ROHAN), dateOfJoining: "2027-01-10" };
check("C14", "someone who joins later is in from their joining day, with 30 days to set goals", !CY.isIncluded(cyc, joiner, "2027-01-09") && CY.isIncluded(cyc, joiner, "2027-01-10") && j(CY.goalWindow(cyc, joiner)) === j({ from: "2027-01-10", to: "2027-02-08" }) && CY.periodFor(cyc, joiner).from === "2027-01-10");
check("C15", "a draft can be deleted, an open cycle can't", !CY.deleteCycle(PRIYA, "PC-1").ok && CY.deleteCycle(PRIYA, CY.saveCycle(PRIYA, { ...base(), name: "To delete" }).id).ok);

// ---------- G: goals ----------
const gf = (o = {}) => ({ type: "individual", title: "Close 40 support tickets", description: "Faster replies", weight: 60, measure: { kind: "number", target: 40, unit: "tickets" }, startOn: "2026-12-01", dueOn: "2027-03-31", alignedTo: null, ...o });
check("G1", "company goals are HR's, team goals a manager's", !GO.createGoal(SNEHA, gf({ type: "company" })).ok && !GO.createGoal(ROHAN, gf({ type: "team" })).ok && !GO.createGoal(ROHAN, gf({ type: "company" })).ok);
const co = GO.createGoal(PRIYA, gf({ type: "company", title: "Grow revenue by 20%", weight: null })), team = GO.createGoal(SNEHA, gf({ type: "team", title: "Ship the billing rebuild", weight: null, alignedTo: "PG-1" }));
check("G2", "both are published at once; everyone reads the company's, the team its own", co.ok && team.ok && EVERYONE.every((u) => GO.getGoal(u, co.id)) && Boolean(GO.getGoal(ROHAN, team.id)) && GO.getGoal(MEERA, team.id) === null && GO.getGoal(KABIR, team.id) === null);
check("G3", "a goal's form: a title, a weight of 1 to 100, a number with a unit, dates in the cycle", ["title", "weight", "target", "unit", "startOn", "dueOn"].every((f, i) => { const r = GO.createGoal(ROHAN, gf([{ title: "x" }, { weight: 0 }, { measure: { kind: "number", target: 0, unit: "x" } }, { measure: { kind: "number", target: 4, unit: "" } }, { startOn: "2026-09-01" }, { dueOn: "2027-06-01" }][i])); return !r.ok && r.field === f; }));
const g1 = GO.createGoal(ROHAN, gf({ alignedTo: team.id }));
check("G4", "a person's goal starts as a draft nobody else sees", g1.ok && GO.getGoal(ROHAN, g1.id).status === "draft" && [SNEHA, PRIYA, AARAV, ARJUN, KABIR].every((u) => GO.getGoal(u, g1.id) === null));
check("G5", "it can't be aligned to another team's goal", !GO.createGoal(MEERA, gf({ alignedTo: team.id })).ok && GO.createGoal(MEERA, gf({ alignedTo: co.id, title: "Meera's own goal" })).ok);
check("G6", "sent: it waits for the manager; only the owner sends it", !GO.sendGoal(SNEHA, g1.id).ok && GO.sendGoal(ROHAN, g1.id).ok && GO.goalsWaitingFor(SNEHA).map((g) => g.id).join() === g1.id && GO.goalsWaitingFor(KABIR).length === 0 && GO.goalsWaitingFor(ROHAN).length === 0);
check("G7", "now the owner, their manager, HR and the Admin see it; a peer and another manager never", [ROHAN, SNEHA, PRIYA, AARAV].every((u) => GO.getGoal(u, g1.id)) && [ARJUN, KABIR, MEERA, ANANYA].every((u) => GO.getGoal(u, g1.id) === null && GO.goalsOf(u, ROHAN, "PC-1").length === 0));
check("G8", "nobody approves their own goal, not even HR or the manager of a team", !GO.decideGoal(ROHAN, g1.id, "approve").ok && (() => { const own = GO.createGoal(PRIYA, gf({ title: "Priya's own goal" })); GO.sendGoal(PRIYA, own.id); const r = GO.decideGoal(PRIYA, own.id, "approve"); GO.recallGoal(PRIYA, own.id); return !r.ok; })());
check("G9", "HR doesn't decide in the manager's place", !GO.decideGoal(PRIYA, g1.id, "approve").ok && !GO.decideGoal(ARJUN, g1.id, "approve").ok);
check("G10", "asking for changes needs a comment and gives it back", !GO.decideGoal(SNEHA, g1.id, "changes", "").ok && GO.decideGoal(SNEHA, g1.id, "changes", "Make it 50 tickets").ok && GO.getGoal(ROHAN, g1.id).status === "draft" && GO.goalsToAnswer(ROHAN).includes(g1.id) && GO.getGoal(ROHAN, g1.id).history.at(-1).note === "Make it 50 tickets");
GO.changeGoal(ROHAN, g1.id, gf({ alignedTo: team.id, measure: { kind: "number", target: 50, unit: "tickets" } }));
GO.sendGoal(ROHAN, g1.id);
check("G11", "the manager suggests a change; it waits for the person, not the manager", GO.suggestChange(SNEHA, g1.id, gf({ alignedTo: team.id, weight: 70, measure: { kind: "number", target: 45, unit: "tickets" } }), "45 is fair").ok && GO.getGoal(ROHAN, g1.id).proposal.values.weight === 70 && GO.getGoal(ROHAN, g1.id).weight === 60 && GO.goalsWaitingFor(SNEHA).length === 0 && !GO.decideGoal(SNEHA, g1.id, "approve").ok);
check("G12", "the person agrees: approved as changed, both steps in the history", !GO.answerSuggestion(SNEHA, g1.id, true).ok && GO.answerSuggestion(ROHAN, g1.id, true).ok && (() => { const g = GO.getGoal(ROHAN, g1.id); return g.status === "approved" && g.weight === 70 && g.decidedBy === SNEHA && g.history.slice(-2).map((h) => h.what).join() === "change-suggested,change-agreed"; })());
const g2 = GO.createGoal(ROHAN, gf({ title: "Write the runbook", weight: 50, measure: { kind: "milestone" } }));
GO.sendGoal(ROHAN, g2.id);
check("G13", "over 100 is a warning while goal setting is open", GO.weightOf(ROHAN, ROHAN, "PC-1").state === "over" && GO.weightOf(ROHAN, ROHAN, "PC-1").total === 120);
const before = GO.createGoal(ARJUN, gf({ title: "Arjun's first goal", weight: 80 }));
GO.sendGoal(ARJUN, before.id);
check("G14", "a declined suggestion leaves the goal waiting as it was", GO.suggestChange(SNEHA, before.id, gf({ title: "Arjun's first goal", weight: 70 }), "Less weight").ok && GO.answerSuggestion(ARJUN, before.id, false).ok && GO.getGoal(ARJUN, before.id).weight === 80 && GO.getGoal(ARJUN, before.id).status === "waiting" && GO.goalsWaitingFor(SNEHA).some((g) => g.id === before.id));
GO.decideGoal(SNEHA, before.id, "approve");
check("G15", "the tree hangs the goal under the team's, under the company's; a peer's is not in it", (() => { const t = GO.goalTree(ROHAN, "PC-1"), c = t.find((n) => n.goal.id === co.id), tm = c?.children.find((n) => n.goal.id === team.id); return Boolean(tm) && tm.children.some((n) => n.goal.id === g1.id) && !j(GO.goalTree(ROHAN, "PC-1", [ROHAN, ARJUN])).includes("Arjun's first goal"); })());
// progress and health: the dates make 40 % of the time gone
const H = (o) => ({ status: "approved", startOn: "2026-12-01", dueOn: "2026-12-11", measure: { kind: "number", target: 100, unit: "%" }, updates: [], ...o }), up = (value) => [{ id: "U1", on: "2026-12-02", at: "x", value }];
check("G16", "the colour is worked out: 10 behind is on track, 25 at risk, more is behind; past the day is behind", j([["2026-12-05", 30], ["2026-12-05", 29], ["2026-12-05", 15], ["2026-12-05", 14], ["2026-12-12", 99], ["2026-12-12", 100]].map(([d, v]) => GO.healthOf(H({ updates: up(v) }), d))) === j(["on-track", "at-risk", "at-risk", "behind", "behind", "on-track"]));
check("G17", "a yes or no goal: on track until three quarters of the time, then at risk, then behind", j(["2026-12-08", "2026-12-09", "2026-12-12"].map((d) => GO.healthOf(H({ measure: { kind: "milestone" } }), d))) === j(["on-track", "at-risk", "behind"]));
check("G18", "a draft has no colour, and the colour is never in storage", GO.healthOf(H({ status: "draft" }), TODAY) === null && !/"health"|"percent"/.test(mem.get("officeos:perf-goals")));
check("G19", "only the owner updates it; the number, the day and the note are checked", !GO.addProgress(SNEHA, g1.id, { value: 5 }).ok && !GO.addProgress(ROHAN, g1.id, { value: "" }).ok && !GO.addProgress(ROHAN, g1.id, { value: 5, on: "2027-01-01" }).ok && GO.addProgress(ROHAN, g1.id, { value: 9, on: "2026-12-10", note: "Nine closed", says: "behind" }).ok && GO.getGoal(ROHAN, g1.id).percent === 20);
check("G20", "what they say is kept as their words; the colour still comes from the numbers", GO.getGoal(ROHAN, g1.id).updates[0].says === "behind" && GO.getGoal(ROHAN, g1.id).health === "on-track");
const pdf = { name: "proof.pdf", bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, ...new Array(40).fill(32)]) };
const withFile = GO.addProgress(ROHAN, g1.id, { value: 10, file: pdf });
check("G21", "an attachment goes through checkFile, and only those who see the goal open it", withFile.ok && !GO.addProgress(ROHAN, g1.id, { value: 10, file: { name: "x.exe", bytes: new Uint8Array([1, 2, 3]) } }).ok && GO.goalAttachment(SNEHA, g1.id, "U2").ok && !GO.goalAttachment(ARJUN, g1.id, "U2").ok && GO.getGoal(ROHAN, g1.id).updates[0].attachment.name === "proof.pdf" && !("data" in GO.getGoal(ROHAN, g1.id).updates[0].attachment), j(withFile));
check("G22", "the manager comments; a peer can't", GO.addGoalComment(SNEHA, g1.id, "Good start").ok && !GO.addGoalComment(ARJUN, g1.id, "Me too").ok);
check("G23", "completed only at 100 %", !GO.completeGoal(ROHAN, before.id).ok && GO.addProgress(ARJUN, before.id, { value: 40 }).ok && GO.completeGoal(ARJUN, before.id).ok && GO.getGoal(ARJUN, before.id).status === "completed");
// after goal setting closes
day("2026-12-22");
check("G24", "after goal setting closes the person can't add, change or drop a goal", !GO.createGoal(ROHAN, gf()).ok && !GO.changeGoal(ROHAN, g1.id, gf()).ok && !GO.dropGoal(ROHAN, g1.id).ok);
check("G25", "approving past a total of 100 is refused then (HR approves now: it has moved up)", !GO.mayDecideGoal(SNEHA, raw("perf-goals").list.find((g) => g.id === g2.id)) && !GO.decideGoal(PRIYA, g2.id, "approve").ok && /can't pass 100/.test(GO.decideGoal(PRIYA, g2.id, "approve").error) /* PM2 (behaviour; was Sneha: a goal that moved up to HR is HR's alone) */ && GO.getGoal(ROHAN, g2.id).status === "waiting");
check("G26", "only the manager changes it then, with a reason, and not past 100", !GO.changeAfterClose(SNEHA, g2.id, gf({ title: "Write the runbook", weight: 30, measure: { kind: "milestone" } }), "").ok && !GO.changeAfterClose(SNEHA, g2.id, gf({ title: "Write the runbook", weight: 31, measure: { kind: "milestone" } }), "Too much").ok && !GO.changeAfterClose(PRIYA, g2.id, gf({ weight: 30 }), "HR says so").ok && !GO.changeAfterClose(ARJUN, g2.id, gf({ weight: 30 }), "Peer says so").ok && GO.changeAfterClose(SNEHA, g2.id, gf({ title: "Write the runbook", weight: 30, measure: { kind: "milestone" } }), "Weights total 100").ok && !GO.decideGoal(SNEHA, g2.id, "approve").ok && GO.decideGoal(PRIYA, g2.id, "approve").ok /* PM2 (behaviour; was Sneha) */);
check("G27", "the reason is in the history, and the total is 100", GO.getGoal(ROHAN, g2.id).history.some((h) => h.what === "changed-after-close" && h.note === "Weights total 100") && GO.weightOf(SNEHA, ROHAN, "PC-1").state === "exact");
check("G28", "the manager drops a goal only with a reason", !GO.dropGoal(SNEHA, g1.id, "").ok && GO.getGoal(SNEHA, g1.id).can.dropNeedsReason);

// ---------- E: the resolver ----------
day("2026-12-14");
const e1 = GO.createGoal(ARJUN, gf({ title: "Arjun's second goal", weight: 20 }));
GO.sendGoal(ARJUN, e1.id);
day("2026-12-16");
const stored = (id) => raw("perf-goals").list.find((g) => g.id === id);
check("E1", "within 3 working days it stays with the manager alone", GO.goalRoute(stored(e1.id)).approverId === SNEHA && !GO.goalRoute(stored(e1.id)).escalated && GO.mayDecideGoal(SNEHA, stored(e1.id)) && [AARAV, PRIYA, KABIR].every((u) => !GO.mayDecideGoal(u, stored(e1.id))));
day("2026-12-21");
const up1 = GO.goalRoute(stored(e1.id)), decider = up1.approverId ?? PRIYA;
check("E2", "after 3 working days it moves one step up (then both may decide it) or to HR (then HR alone), nobody else", Boolean(up1.escalated) && decider !== SNEHA && GO.mayDecideGoal(SNEHA, stored(e1.id)) === Boolean(up1.approverId) /* PM2 (behaviour; was: the manager too) */ && GO.mayDecideGoal(decider, stored(e1.id)) && !GO.mayDecideGoal(KABIR, stored(e1.id)) && !GO.mayDecideGoal(ARJUN, stored(e1.id)), j(up1));
const esc = () => AU.eventsFor(ARJUN).filter((e) => e.kind === "approval-escalated").length;
check("E3", "deciding it writes the escalation once, without the goal's words", esc() === 0 && GO.decideGoal(decider, e1.id, "approve").ok && esc() === 1 && GO.getGoal(ARJUN, e1.id).decidedBy === decider && !j(AU.eventsFor(ARJUN)).includes("second goal"));
day("2026-12-14");
const dl = AP.setDelegation(SNEHA, { fromId: SNEHA, toId: KABIR, from: "2026-12-14", to: "2026-12-18", kinds: ["goal"], note: "Away this week" });
const e2 = GO.createGoal(ROHAN, gf({ title: "A goal for the delegate", weight: 5 }));
GO.sendGoal(ROHAN, e2.id);
check("E4", "a delegate sees and decides it while it waits, and nothing of the person's other goals", dl.ok && GO.goalsWaitingFor(KABIR).map((g) => g.id).includes(e2.id) && GO.getGoal(KABIR, g1.id) === null && GO.decideGoal(KABIR, e2.id, "changes", "Say which part").ok && GO.getGoal(KABIR, e2.id) === null, j(dl));
GO.dropGoal(ROHAN, e2.id);
day("2026-12-11");

// ---------- O: 1:1s ----------
check("O1", "a 1:1 is with your manager or a direct report, nobody else", OO.partnersOf(SNEHA).filter((p) => p.iLead).map((p) => p.id).sort().join() === [ROHAN, ARJUN].sort().join() && !OO.planOneOnOne(ROHAN, { withId: ARJUN, on: TODAY }).ok && !OO.planOneOnOne(PRIYA, { withId: ROHAN, on: TODAY }).ok);
const o1 = OO.planOneOnOne(SNEHA, { withId: ROHAN, on: "2026-12-10", cadence: "weekly" });
check("O2", "planned, with how often; not twice on a day", o1.ok && o1.id === "OO-1" && OO.getOneOnOne(ROHAN, "OO-1").cadence === "weekly" && !OO.planOneOnOne(ROHAN, { withId: SNEHA, on: "2026-12-10" }).ok);
check("O3", "both add to the agenda; each takes off only their own", OO.addAgenda(SNEHA, o1.id, "The release plan").ok && OO.addAgenda(ROHAN, o1.id, "My training").ok && !OO.removeAgenda(SNEHA, o1.id, "A2").ok && OO.addAgenda(ROHAN, o1.id, "To take off").ok && OO.removeAgenda(ROHAN, o1.id, "A3").ok && OO.getOneOnOne(SNEHA, o1.id).agenda.length === 2);
check("O4", "shared notes and an action with an owner and a day", OO.saveNotes(SNEHA, o1.id, "We agreed on Friday releases").ok && OO.addAction(ROHAN, o1.id, { title: "Book the course", ownerId: ROHAN, due: "2026-12-08" }).ok && !OO.addAction(ROHAN, o1.id, { title: "Not ours", ownerId: ARJUN }).ok && OO.getOneOnOne(SNEHA, o1.id).actions[0].overdue);
check("O5", "nobody else reads it: a colleague, HR, the Admin, the next manager up", [ARJUN, PRIYA, AARAV, KABIR, ANANYA].every((u) => OO.getOneOnOne(u, o1.id) === null && !OO.oneOnOnesOf(u).some((x) => x.id === o1.id) && !OO.saveNotes(u, o1.id, "hello").ok && !OO.addAgenda(u, o1.id, "hello").ok));
check("O6", "a private note is read by its author only: not the other person, not HR", OO.savePrivateNote(SNEHA, o1.id, "Looks tired, check the load").ok && OO.privateNote(SNEHA, o1.id) === "Looks tired, check the load" && OO.privateNote(ROHAN, o1.id) === "" && OO.privateNote(PRIYA, o1.id) === null && [PRIYA, AARAV, ROHAN].every((u) => OO.privateNote(u, o1.id, SNEHA) === null));
check("O7", "it is in the author's own box, never in the shared record, and leaves no audit row", !mem.get("officeos:perf-oneonones").includes("Looks tired") && j(raw(`perf-private:${SNEHA}`)).includes("Looks tired") && raw(`perf-private:${ROHAN}`) === null && !j(AU.eventsFor(ROHAN)).includes("private") && !j(OO.getOneOnOne(ROHAN, o1.id)).includes("Looks tired"));
check("O8", "an empty private note is removed", OO.savePrivateNote(ROHAN, o1.id, "Mine").ok && OO.savePrivateNote(ROHAN, o1.id, " ").ok && j(raw(`perf-private:${ROHAN}`).notes) === "{}" && !OO.savePrivateNote(PRIYA, o1.id, "HR was here").ok);
check("O9", "HR sees that it took place, the day only", OO.heldDates(PRIYA).length === 0 && OO.markHeld(ROHAN, o1.id, { nextOn: "2026-12-17" }).ok && j(OO.heldDates(PRIYA)) === j([{ managerId: SNEHA, reportId: ROHAN, on: "2026-12-10" }]) && [SNEHA, ROHAN, KABIR].every((u) => OO.heldDates(u) === null));
check("O10", "held: the next one is planned with the same rhythm, and one ahead can't be marked", OO.oneOnOnesOf(ROHAN)[0].on === "2026-12-17" && OO.oneOnOnesOf(ROHAN)[0].cadence === "weekly" && !OO.markHeld(SNEHA, "OO-2").ok && !OO.markHeld(SNEHA, o1.id).ok);
check("O11", "not due on the seventh day, due after it", OO.oneOnOnesDue(SNEHA, "2026-12-17").length === 0 && j(OO.oneOnOnesDue(SNEHA, "2026-12-18")) === j([{ reportId: ROHAN, date: "2026-12-17", days: 1, last: "2026-12-10" }]) && OO.oneOnOnesDue(KABIR, "2026-12-18").length === 0);
check("O12", "the manager is reminded; the report, HR and others aren't; it can be dismissed", (() => { const r = RM.remindersFor(SNEHA, "2026-12-18").find((x) => x.rule === "oneOnOneDue"); return r?.text === "1:1 with Rohan Gupta is due" && r.label === "1:1 due" && [ROHAN, PRIYA, AARAV].every((u) => !RM.remindersFor(u, "2026-12-18").some((x) => x.rule === "oneOnOneDue")) && RM.dismissReminder(SNEHA, r.key).ok && !RM.remindersFor(SNEHA, "2026-12-18").some((x) => x.rule === "oneOnOneDue"); })());
check("O13", "an action is ticked by either of them", OO.setActionDone(SNEHA, o1.id, "T1", true).ok && OO.getOneOnOne(ROHAN, o1.id).actions[0].done && !OO.setActionDone(ARJUN, o1.id, "T1", false).ok);
check("O14", "a planned one can be cancelled, a held one can't", OO.cancelOneOnOne(ROHAN, "OO-2").ok && !OO.cancelOneOnOne(ROHAN, o1.id).ok);

// ---------- F: feedback ----------
const ff = (o = {}) => ({ to: ROHAN, kind: "praise", tag: "Teamwork", text: "Thanks for the late release help", visibility: "person", ...o });
check("F1", "to an active colleague, not yourself, with a tag", !FB.giveFeedback(ROHAN, ff()).ok && !FB.giveFeedback(ARJUN, ff({ to: DIVYA })).ok && !FB.giveFeedback(ARJUN, ff({ tag: "Nope" })).ok && !FB.giveFeedback(ARJUN, ff({ text: "ok" })).ok && FB.feedbackTags(ROHAN).includes("Customer focus"));
const f1 = FB.giveFeedback(ARJUN, ff({ kind: "constructive", text: "Please reply to reviews sooner" }));
const f2 = FB.giveFeedback(ARJUN, ff({ visibility: "manager", text: "Great pairing on the billing bug" }));
check("F2", "constructive feedback is never public", !FB.giveFeedback(ARJUN, ff({ kind: "constructive", visibility: "public" })).ok && raw("perf-feedback").list.every((f) => f.kind === "praise" || f.visibility !== "public"));
check("F3", "only for the person: the manager, HR and the Admin read nothing and see no name", f1.ok && [SNEHA, PRIYA, AARAV, KABIR].every((u) => FB.getFeedback(u, f1.id) === null) && !j(FB.teamFeedback(SNEHA)).includes("reply to reviews") && FB.teamFeedback(PRIYA).length === 0 && FB.feedbackFor(ROHAN).some((f) => f.id === f1.id && f.fromName === S.getUser(ARJUN).name));
check("F4", "and their manager: the manager too, HR still not", f2.ok && FB.teamFeedback(SNEHA).map((f) => f.id).join() === f2.id && FB.getFeedback(SNEHA, f2.id).fromName === S.getUser(ARJUN).name && FB.getFeedback(PRIYA, f2.id) === null && FB.getFeedback(AARAV, f2.id) === null);
for (const [i, who] of [KABIR, ANANYA, PRIYA, ARJUN].entries()) { NOW += 60000 * (i + 1); FB.giveFeedback(who, ff({ visibility: "public", text: `Public praise number ${i + 1}` })); }
check("F5", "public praise is on the card for everyone, the latest three", EVERYONE.every((u) => FB.recognition(u).length === 3) && FB.recognition(MEERA).map((r) => r.text.slice(-1)).join() === "4,3,2" && !j(FB.recognition(MEERA)).includes("reviews"));
const pub = FB.recognition(ROHAN)[0];
check("F6", "the person it is about can hide it, nobody else", !FB.setPraiseHidden(ARJUN, pub.id, true).ok && !FB.setPraiseHidden(PRIYA, pub.id, true).ok && FB.setPraiseHidden(ROHAN, pub.id, true).ok && !FB.recognition(MEERA).some((r) => r.id === pub.id) && FB.getFeedback(MEERA, pub.id) === null && Boolean(FB.getFeedback(ROHAN, pub.id)));
check("F7", "new feedback counts until it is read", FB.unreadFeedback(ROHAN) === 6 && FB.markFeedbackRead(ROHAN) && FB.unreadFeedback(ROHAN) === 0 && FB.markFeedbackRead(ROHAN) === false);
check("F8", "asking: one open request to a colleague, answered or declined by them", FB.askForFeedback(ROHAN, { to: KABIR, about: "My talk on Monday" }).ok && !FB.askForFeedback(ROHAN, { to: KABIR, about: "Again please" }).ok && FB.requestsFor(KABIR).waiting.length === 1 && FB.requestsFor(ARJUN).waiting.length === 0 && !FB.declineRequest(ARJUN, "FR-1").ok && !FB.giveFeedback(ARJUN, ff({ requestId: "FR-1" })).ok && FB.giveFeedback(KABIR, ff({ to: MEERA, requestId: "FR-1", text: "The talk was clear and short" })).ok && FB.requestsFor(ROHAN).asked[0].status === "answered" && FB.feedbackFor(ROHAN)[0].from === KABIR && FB.feedbackFor(MEERA).length === 0);
check("F9", "declined: the person sees that it was", FB.askForFeedback(ROHAN, { to: ANANYA, about: "The design review" }).ok && FB.declineRequest(ANANYA, "FR-2").ok && FB.requestsFor(ROHAN).asked.find((r) => r.id === "FR-2").status === "declined");
check("F10", "the audit rows never name the receiver", AU.allEvents ? AU.allEvents().filter((e) => e.kind.startsWith("feedback-")).every((e) => e.userId === null) : !j(AU.eventsFor(ROHAN)).includes("feedback-given"));
check("F11", "someone with no manager: not \"and their manager\"", RE.managerOf(AARAV) !== null || !FB.giveFeedback(ROHAN, ff({ to: AARAV, visibility: "manager" })).ok);

// ---------- R: self-reviews ----------
day("2026-12-28");
check("R1", "not before the phase", SR.mySelfReview(ROHAN).canWrite === false && !SR.saveSelfReview(ROHAN, {}).ok && SR.selfReviewDue(ROHAN) === null);
day("2027-01-05");
const goalsNow = SR.mySelfReview(ROHAN).goals;
check("R2", "in the phase: the competencies and the approved goals", SR.mySelfReview(ROHAN).canWrite && goalsNow.map((g) => g.id).sort().join() === [g1.id, g2.id].sort().join() && SR.mySelfReview(ROHAN).cycle.competencies.length === 7, j(goalsNow.map((g) => g.id)));
const answers = { competencies: Object.fromEntries(CY.getCycle("PC-1").competencies.map((c) => [c.id, { rating: 4, comment: "A steady half" }])), goals: Object.fromEntries(goalsNow.map((g) => [g.id, { rating: 3, comment: "" }])), overall: "A good half year for me", grow: "System design" };
check("R3", "a draft may be unfinished, and the person alone reads it", SR.saveSelfReview(ROHAN, { overall: "Half written words" }).ok && SR.readSelfReview(ROHAN, ROHAN, "PC-1").overall === "Half written words" && [SNEHA, PRIYA, AARAV, ARJUN].every((u) => SR.readSelfReview(u, ROHAN, "PC-1") === null) && SR.selfReviewStatus(SNEHA, ROHAN, "PC-1").status === "draft" && SR.selfReviewStatus(ARJUN, ROHAN, "PC-1") === null);
check("R4", "to submit, every rating and both texts are needed", !SR.submitSelfReview(ROHAN, {}).ok && !SR.submitSelfReview(ROHAN, { ...answers, grow: "" }).ok && !SR.submitSelfReview(ROHAN, { ...answers, goals: {} }).ok && !SR.saveSelfReview(ROHAN, { competencies: { quality: { rating: 9 } } }).ok);
check("R5", "submitted: the manager reads it, HR only that it is done", SR.submitSelfReview(ROHAN, answers).ok && SR.readSelfReview(SNEHA, ROHAN, "PC-1").overall === answers.overall && [PRIYA, AARAV, ARJUN, KABIR].every((u) => SR.readSelfReview(u, ROHAN, "PC-1") === null) && j(Object.keys(SR.selfReviewStatus(PRIYA, ROHAN, "PC-1")).sort()) === j(["asked", "status", "submittedOn"]) && SR.selfReviewStatus(PRIYA, ROHAN, "PC-1").status === "submitted");
check("R6", "it is locked then", !SR.saveSelfReview(ROHAN, answers).ok && !SR.submitSelfReview(ROHAN, answers).ok && SR.mySelfReview(ROHAN).canWrite === false);
check("R7", "the person asks with a reason; it waits for the manager", !SR.askReopen(ROHAN, "PC-1", "").ok && SR.askReopen(ROHAN, "PC-1", "I forgot a goal").ok && SR.reopensWaitingFor(SNEHA).length === 1 && SR.reopensWaitingFor(PRIYA).length === 0 && SR.reopensWaitingFor(KABIR).length === 0 && !SR.saveSelfReview(ROHAN, answers).ok);
const srId = SR.readSelfReview(ROHAN, ROHAN, "PC-1").id;
check("R8", "not themselves, not a peer; HR may allow it too", !SR.answerReopen(ROHAN, srId, true).ok && !SR.answerReopen(ARJUN, srId, true).ok && SR.reopenAsk(PRIYA, ROHAN, "PC-1")?.reason === "I forgot a goal" && SR.answerReopen(SNEHA, srId, false).ok && SR.readSelfReview(ROHAN, ROHAN, "PC-1").status === "submitted");
SR.askReopen(ROHAN, "PC-1", "One more time please");
check("R9", "allowed: a draft again, the person's alone, with audit rows", SR.answerReopen(PRIYA, srId, true).ok && SR.readSelfReview(SNEHA, ROHAN, "PC-1") === null && SR.mySelfReview(ROHAN).canWrite && ["self-review-submitted", "self-review-reopen-asked", "self-review-reopen-declined", "self-review-reopened"].every((k) => AU.eventsFor(ROHAN).some((e) => e.kind === k)));
check("R10", "the reminder starts 7 days before the phase ends, for the person only", SR.selfReviewDue(ARJUN, "2027-01-07") === null && SR.selfReviewDue(ARJUN, "2027-01-08")?.days === 7 && RM.remindersFor(ARJUN, "2027-01-15").some((r) => r.rule === "selfReviewDue" && r.text === "Your self-review is due today") && !RM.remindersFor(SNEHA, "2027-01-15").some((r) => r.rule === "selfReviewDue" && r.userId === ARJUN) && SR.selfReviewDue(ARJUN, "2027-01-16") === null);
day("2027-01-16");
check("R11", "after the phase a reopened one can still be sent; another can't be started", SR.submitSelfReview(ROHAN, answers).ok && !SR.saveSelfReview(ARJUN, answers).ok);

// ---------- T: reports and search ----------
const run = (who, id, f = {}) => RP.runReport(who, id, f);
check("T1", "HR runs the three; a manager goal progress and the cadence for their team; an employee none", ["goal-progress", "self-review-completion", "oneonone-cadence"].every((id) => run(PRIYA, id).ok) && run(SNEHA, "goal-progress").ok && run(SNEHA, "oneonone-cadence").ok && !run(SNEHA, "self-review-completion").ok && ["goal-progress", "self-review-completion", "oneonone-cadence"].every((id) => !run(ROHAN, id).ok));
check("T2", "the manager's rows are their direct reports only", run(SNEHA, "goal-progress").rows.map((r) => r.person).sort().join() === [S.getUser(ROHAN).name, S.getUser(ARJUN).name].sort().join() && run(SNEHA, "oneonone-cadence").rows.length === 2);
const words = /Close 40|runbook|Arjun's|billing|Friday|Looks tired|good half year|System design|steady/;
check("T3", "no goal's words, no note and no review text in any report or its file", ["goal-progress", "self-review-completion", "oneonone-cadence"].every((id) => !words.test(j(run(PRIYA, id).rows)) && !words.test(RP.reportCsv(PRIYA, id).text)));
check("T4", "the counts add up", (() => { const r = run(PRIYA, "goal-progress").rows.find((x) => x.person === S.getUser(ROHAN).name), s = run(PRIYA, "self-review-completion").rows; return r.goals === 2 && r.onTrack + r.atRisk + r.behind === 2 && s.reduce((n, x) => n + x.people, 0) >= EVERYONE.length && s.reduce((n, x) => n + x.submitted, 0) === 1; })());
check("T5", "HR's cadence rows are departments, a manager's are people", run(PRIYA, "oneonone-cadence", { from: "2026-12-01", to: "2026-12-31" }).rows.every((r) => !S.getAllUsers().some((u) => u.name === r.who)) && run(PRIYA, "oneonone-cadence", { from: "2026-12-01", to: "2026-12-31" }).rows.reduce((n, r) => n + r.held, 0) === 1 && run(SNEHA, "oneonone-cadence", { from: "2026-12-01", to: "2026-12-31" }).rows.find((r) => r.who === S.getUser(ROHAN).name).held === 1);
check("T6", "the search finds your own goals only", SD.myMore(ROHAN, "runbook").some((r) => r.kind === "goal" && r.id === g2.id) && [SNEHA, PRIYA, ARJUN].every((u) => !SD.myMore(u, "runbook").length));

// ---------- closing ----------
check("C16", "closed by HR: everything in it can only be read", !CY.closeCycle(SNEHA, "PC-1").ok && CY.closeCycle(PRIYA, "PC-1").ok && !CY.saveCycle(PRIYA, { ...CY.getCycle("PC-1"), name: "Changed later" }).ok && !CY.openCycle(PRIYA, "PC-1").ok && !GO.addProgress(ROHAN, g1.id, { value: 30 }).ok && !GO.addGoalComment(SNEHA, g1.id, "Late comment").ok && !GO.changeAfterClose(SNEHA, g1.id, gf(), "Late change").ok && !SR.askReopen(ROHAN, "PC-1", "Too late now").ok && GO.getGoal(ROHAN, g1.id) !== null && SR.readSelfReview(SNEHA, ROHAN, "PC-1") !== null);

// ---------- W ----------
const readAll = () => {
  for (const u of [...EVERYONE, DIVYA]) {
    CY.cycleFor(u); CY.cyclesOf(u); CY.allCycles(u); GO.goalsOf(u, u, "PC-1"); GO.goalTree(u, "PC-1"); GO.sharedGoals(u, "PC-1"); GO.goalsWaitingFor(u); GO.goalsToAnswer(u); OO.oneOnOnesOf(u); OO.partnersOf(u); OO.heldDates(u); OO.oneOnOnesDue(u);
    FB.feedbackFor(u); FB.feedbackGivenBy(u); FB.teamFeedback(u); FB.recognition(u); FB.requestsFor(u); SR.mySelfReview(u); SR.reopensWaitingFor(u); SR.selfReviewDue(u); RM.remindersFor(u); for (const r of RP.reportsFor(u)) RP.runReport(u, r.id);
  }
};
readAll();   // the older stores seed themselves on their first read
const snap = snapshot();
readAll();
check("W1", "reads write nothing", snapshot() === snap, (() => { const was = new Map(JSON.parse(snap)); return [...mem.entries()].filter(([k, v]) => was.get(k) !== v).map(([k]) => k).join(" "); })());
check("W2", "an inactive person sees and writes nothing", GO.getGoal(DIVYA, co.id) === null && FB.recognition(DIVYA).length === 0 && OO.oneOnOnesOf(DIVYA).length === 0 && !FB.giveFeedback(DIVYA, ff()).ok);
const trail = j([...mem.entries()].filter(([k]) => /audit/.test(k)));
check("W3", "the audit trail has the rows and none of the words", trail.includes("goal-approved") && trail.includes("oneonone-held") && !/Close 40|runbook|50 tickets|45 is fair|late release|reply to reviews|Public praise|good half year|Friday|Looks tired|forgot a goal|talk on Monday|Weights total/.test(trail));
check("W4", "no stored person is rewritten", j(S.getAllUsers()) === usersAtStart);
check("W5", "the new keys, and no others", (() => { const keys = [...mem.keys()].filter((k) => /perf-/.test(k)).sort(); return j(keys) === j(["officeos:perf-cycles", "officeos:perf-feedback", "officeos:perf-feedback-requests", "officeos:perf-goals", "officeos:perf-oneonones", `officeos:perf-private:${SNEHA}`, `officeos:perf-private:${ROHAN}`, "officeos:perf-self-reviews"].sort()); })(), j([...mem.keys()].filter((k) => /perf-/.test(k))));
check("W6", "every perf store is version 1", [...mem.keys()].filter((k) => /perf-/.test(k)).every((k) => JSON.parse(mem.get(k)).version === 1));

// ---------- L: one level up, and one day later ----------
const movedUp = S.updateUser(AARAV, SNEHA, { reportingManagerId: KABIR });
check("L1", "the manager's manager (no performance:manage) reads no goal, no review, no 1:1 and no feedback of the level below", movedUp.ok !== false && RE.managerOf(SNEHA) === KABIR && GO.getGoal(KABIR, g1.id) === null && GO.goalsOf(KABIR, ROHAN, "PC-1").length === 0 && GO.getGoal(SNEHA, g1.id) !== null && SR.selfReviewStatus(KABIR, ROHAN, "PC-1") === null && OO.getOneOnOne(KABIR, o1.id) === null && FB.teamFeedback(KABIR).length === 0 && !run(KABIR, "goal-progress").rows.some((r) => r.person === S.getUser(ROHAN).name), j([movedUp, RE.managerOf(SNEHA)]));
check("L2", "after every progress update the colour is still in no record, and the same numbers give another colour later", !/"health"|"percent"|"elapsed"/.test(mem.get("officeos:perf-goals")) && GO.getGoal(ROHAN, g1.id, "2026-12-11").health === "on-track" && GO.getGoal(ROHAN, g1.id, "2027-03-30").health === "behind", j([GO.getGoal(ROHAN, g1.id, "2026-12-11").health, GO.getGoal(ROHAN, g1.id, "2027-03-30").health]));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);