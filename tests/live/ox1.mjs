// usage: node ox1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// OX1: employment fields, onboarding, exit, the document centre, announcements (docs/onboarding-exit-documents.md).
//   P  the three new permissions (163 in 61 modules) and who holds them; the audit kinds and their words; the approval kind "exit"
//   F  the four employment fields: checked by the store, in the job history, who sees them, the work phone in the directory and the search
//   R  the reminders they switch on; a document about to expire
//   T  the checklist templates: the defaults unsaved until a change, the checks
//   O  onboarding: who it can be started for, whose task is whose, done and skipped, complete by itself
//   X  exit: notice days, the resolver, HR, withdrawing, the plan's gates, the interview, the settlement, Complete exit now and on the day
//   D  company documents: audience, 1 MB, versions, acknowledgements, the report, the nudge
//   M  my documents: the owner and users:view only, nowhere else
//   A  announcements: drafts, start, office audience, the words before an edit, reads counted once
//   W  reads write nothing; no stored person is rewritten
// The clock is a fixed instant (Fri 11 Dec 2026, 18:00 UTC), the same date in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
NOW = RealDate.UTC(2026, 11, 11, 18, 0);
const TODAY = "2026-12-11";

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AP = await import("./js/data/approvers.js");
const EH = await import("./js/data/employment-history.js");
const ER = await import("./js/data/employee-record.js");
const RM = await import("./js/data/reminders.js");
const DI = await import("./js/data/directory.js");
const SD = await import("./js/data/search-data.js");
const CA = await import("./js/data/calendar.js");
const RP = await import("./js/data/reports.js");
const LT = await import("./js/data/letters.js");
const AR = await import("./js/data/asset-register.js");
const OF = await import("./js/data/offices-store.js");
const CL = await import("./js/data/checklists.js");
const ON = await import("./js/data/onboarding.js");
const EX = await import("./js/data/exits.js");
const CD = await import("./js/data/company-documents.js");
const MD = await import("./js/data/my-documents.js");
const AN = await import("./js/data/announcements.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const snapshot = () => j([...mem.entries()].sort());
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
const no = (r, part) => r && r.ok === false && (!part || String(r.error).includes(part));
const pdf = (size = 200, name = "file.pdf") => { const b = new Uint8Array(size).fill(0x20); b.set([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); return { name, bytes: b }; };
const kinds = () => AU.allEvents().map((e) => e.kind);
const usersAtStart = j(S.getAllUsers());

section("P  permissions, audit kinds, the approval kind");
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "173 permissions in 67 modules: Admin 168, HR 102, Finance 76, Employee 43, IT 58", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ /* HD1 (behaviour: helpdesk:manage, helpdesk:grievances, learning:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j([PM.ALL_PERMISSIONS.length, Object.keys(PM.PERMISSIONS).length, counts]));
const NEW = ["onboarding:manage", "exit:manage", "documents:manage"];
check("P2", "HR and the Admin hold the three; Finance, employees and IT none; none can be overridden", NEW.every((p) => ["admin", "hr"].every((r) => RO.ROLES[r].permissions.includes(p)) && ["fin", "emp", "it"].every((r) => !RO.ROLES[r].permissions.includes(p)) && !RO.OVERRIDABLE.includes(p)));
check("P3", "every audit kind has its words", AU.AUDIT_KINDS.filter((k) => /^(checklist|onboarding|exit|company-document|document-|my-document|announcement-(drafted|confirmed))/.test(k)).length === 39 /* FT1 (behaviour; the exit asset and notice kinds) */ && AU.AUDIT_KINDS.filter((k) => /^(checklist|onboarding|exit|company-document|document-|my-document|announcement-(drafted|confirmed))/.test(k)).every((k) => AU.AUDIT_LABEL[k]), String(AU.AUDIT_KINDS.filter((k) => /^(checklist|onboarding|exit|company-document|document-|my-document|announcement-(drafted|confirmed))/.test(k)).length));
check("P4", 'the approval kind "exit": Resignations, 2 working days', AP.APPROVAL_KINDS.includes("exit") && AP.KIND_WORDS.exit === "Resignations" && AP.approvalRules().sla.exit === 2);

section("F  the employment fields");
const before = { ...EH.employmentNow(S.getUser(ROHAN)), ...EH.extrasNow(S.getUser(ROHAN)) };
check("F1", "a date that isn't one, or before joining, is refused with its field", no(S.updateUser(PRIYA, ROHAN, { probationEnd: "2026-02-30" })) && S.updateUser(PRIYA, ARJUN, { contractEnd: "1999-01-01" }).field === "contractEnd" && S.updateUser(PRIYA, ARJUN, { confirmationDate: "1999-01-01" }).field === "confirmationDate");
check("F2", "a short work phone is refused", S.updateUser(PRIYA, ROHAN, { workPhone: "12345" }).field === "workPhone");
must(S.updateUser(PRIYA, ROHAN, { probationEnd: "2026-12-20", confirmationDate: "2026-12-16", contractEnd: "2027-01-05", workPhone: "+91 80 4000 1042" }), "fields");
EH.recordFormEdit(PRIYA, ROHAN, before, Object.keys(before), TODAY);
const hist = EH.jobHistoryFor(PRIYA, ROHAN);
check("F3", "each changed field is one applied row, in words", hist.length === 4 && hist.every((c) => c.status === "applied") && hist.map(EH.changeWords).includes("Probation ends: None to 20 Dec 2026") && hist.map(EH.changeWords).includes("Work phone: None to +91 80 4000 1042"), j(hist.map(EH.changeWords)));
check("F4", "employmentOn keeps its five values", j(Object.keys(EH.employmentOn(ROHAN, TODAY))) === j(["designation", "department", "reportingManager", "office", "employmentType"]));
const before2 = EH.employmentNow(S.getUser(ROHAN));
check("F5", "a caller that reads only the five records no extras", EH.recordFormEdit(PRIYA, ROHAN, before2, null, TODAY).recorded.length === 0);
const keysFor = (v) => (ER.profileView(v, ROHAN)?.sections ?? []).flatMap((s) => s.fields.map((f) => f.key));
const JOB = ["probationEnd", "confirmationDate", "contractEnd"];
check("F6", "the dates: the person, HR and their manager; not Finance; a colleague nothing", [ROHAN, PRIYA, SNEHA].every((v) => JOB.every((k) => keysFor(v).includes(k))) && JOB.every((k) => !keysFor(KABIR).includes(k)) && keysFor(ANANYA).length === 0);
check("F6b", "a person without them has none of the four on the profile", !ER.profileView(PRIYA, ARJUN).sections.flatMap((s) => s.fields).some((f) => [...JOB, "workPhone"].includes(f.key)));
check("F7", "the person can't change them on the profile", ER.saveFields(ROHAN, ROHAN, { probationEnd: "2027-01-01" }).ok === false);
must(S.updateOwnContact(ROHAN, ROHAN, { phone: "+91 98111 22333" }), "own phone");
const row = DI.directoryRows(ANANYA, { q: "4000 1042" });
check("F8", "the directory finds by work phone and shows it; never the personal phone", row.length === 1 && row[0].id === ROHAN && row[0].workPhone === "+91 80 4000 1042" && !j(row).includes("98111") && DI.directoryRows(ANANYA, { q: "98111 22333" }).length === 0);
check("F9", "the CSV has the Work phone column after the email", DI.directoryCsv(PRIYA, {}).text.split(/\r?\n/)[0].includes("Work email,Work phone,Employment type"));
check("F10", "the search shows the work phone", SD.searchPeople(ANANYA, "rohan")[0].meta.includes("+91 80 4000 1042") && !j(SD.searchPeople(ANANYA, "rohan")).includes("98111"));

section("R  reminders");
const rules = (v) => RM.remindersFor(v, TODAY).filter((r) => r.userId === ROHAN).map((r) => r.rule).sort();
check("R1", "probation (15 days), contract (30) and confirmation (7) are on and reach HR", j(rules(PRIYA)) === j(["confirmationDue", "contractEnding", "probationEnding"]), j(rules(PRIYA)));
check("R2", "the manager gets probation and contract; a colleague nothing", j(rules(SNEHA)) === j(["contractEnding", "probationEnding"]) && rules(ANANYA).length === 0);
const key = RM.remindersFor(PRIYA, TODAY).find((r) => r.rule === "confirmationDue").key;
RM.dismissReminder(PRIYA, key);
check("R3", "dismissing hides it for that person only", !RM.remindersFor(PRIYA, TODAY).some((r) => r.key === key) && RM.remindersFor(AARAV, TODAY).some((r) => r.key === key));
check("R4", "a rule HR stored wins over the default", (RM.setReminderRules(PRIYA, { confirmationDue: { on: false } }), RM.reminderRules().confirmationDue.on === false));
RM.setReminderRules(PRIYA, { confirmationDue: { on: true, days: 7 } });

section("T  templates");
let snap = snapshot();
const tj = CL.checklistTemplates("onboarding"), te = CL.checklistTemplates("exit");
check("T1", "General joiner, Intern joiner and General exit are there, unsaved", tj.map((t) => t.name).join() === "General joiner,Intern joiner" && te.length === 1 && snapshot() === snap && !box("onboarding-templates"));
check("T2", "the best fit: an intern gets Intern joiner, the rest General joiner", (() => { const intern = S.getAllUsers().find((u) => u.employmentType === "Intern" && u.status !== "inactive"); return (!intern || CL.suggestChecklist("onboarding", intern.id).name === "Intern joiner") && CL.suggestChecklist("onboarding", ROHAN).name === "General joiner"; })());
const good = { kind: "onboarding", name: "Sales joiner", appliesTo: { department: "SAL", employmentType: null }, tasks: [{ title: "Shadow two calls", ownerRole: "manager", dueOffsetDays: 3, required: true, kind: "task" }] };
check("T3", "the checks: a name, a task, a required task, an owner, whole days", no(CL.saveChecklist(PRIYA, { ...good, name: "x" })) && no(CL.saveChecklist(PRIYA, { ...good, tasks: [] })) && no(CL.saveChecklist(PRIYA, { ...good, tasks: [{ ...good.tasks[0], required: false }] })) && no(CL.saveChecklist(PRIYA, { ...good, tasks: [{ ...good.tasks[0], ownerRole: "finance" }] })) && no(CL.saveChecklist(PRIYA, { ...good, tasks: [{ ...good.tasks[0], dueOffsetDays: 1.5 }] })) && no(CL.saveChecklist(PRIYA, { ...good, tasks: [{ ...good.tasks[0], kind: "settlement" }] })));
check("T4", "only HR and the Admin save one", no(CL.saveChecklist(SNEHA, good)) && no(CL.saveChecklist(KABIR, good)));
const saved = must(CL.saveChecklist(PRIYA, good), "save tpl");
check("T5", "saving stores the defaults with it and audits it", box("onboarding-templates").list.length === 4 && saved.id === "OT-4" && kinds()[0] === "checklist-template-set");
check("T6", "a template turned off is not offered", (CL.setChecklistActive(PRIYA, saved.id, false), !CL.checklistTemplates("onboarding", { activeOnly: true }).some((t) => t.id === saved.id)));

section("O  onboarding");
const addJoiner = (name, joining, extra = {}) => must(S.addUser(PRIYA, { name, email: `${name.toLowerCase().replace(/ /g, ".")}@northwind.com`, department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: joining, employmentType: "Full-time", reportingManagerId: SNEHA, ...extra }), name).id;
const NEHA = addJoiner("Neha Verma", "14 Dec 2026"), OM = addJoiner("Om Prakash", "10 Dec 2026");
check("O1", "candidates: future and recent joiners, not people here for long", (() => { const c = ON.onboardingCandidates(PRIYA, TODAY).map((u) => u.id); return c.includes(NEHA) && c.includes(OM) && !c.includes(ROHAN); })());
check("O2", "only HR starts one; not for a long-standing person", no(ON.startOnboarding(SNEHA, NEHA, "OT-1", TODAY)) && no(ON.startOnboarding(PRIYA, ARJUN, "OT-1", TODAY), "days ago") && no(ON.startOnboarding(PRIYA, ROHAN, "OT-1", TODAY), "joining date") && no(ON.startOnboarding(PRIYA, NEHA, "OT-3", TODAY)));
const plan = must(ON.startOnboarding(PRIYA, NEHA, "OT-1", TODAY), "start");
check("O3", "each task has its owner, its date from the joining day and is open", plan.tasks.length === 7 && plan.tasks[0].due === "2026-12-11" && plan.tasks.every((t) => t.state === "open") && plan.baseDate === "2026-12-14");
check("O4", "one plan each", no(ON.startOnboarding(PRIYA, NEHA, "OT-2", TODAY), "already"));
const mine = ON.myOnboarding(NEHA);
check("O5", "the joiner sees their own tasks only", mine.tasks.length === 2 && mine.tasks.every((t) => t.ownerRole === "employee") && !mine.runs);
check("O6", "the manager theirs only; another employee and Finance nothing", ON.getOnboarding(SNEHA, plan.id).tasks.every((t) => t.ownerRole === "manager") && ON.getOnboarding(SNEHA, plan.id).tasks.length === 2 && ON.getOnboarding(OM, plan.id) === null && ON.getOnboarding(KABIR, plan.id) === null && ON.onboardingTasksFor(OM).length === 0 && ON.myOnboarding(OM) === null);
const taskOf = (p, role, i = 0) => p.tasks.filter((t) => t.ownerRole === role)[i].id;
check("O7", "nobody marks another person's task: not a colleague, not the joiner the manager's", no(ON.setOnboardingTask(OM, plan.id, taskOf(plan, "employee"), "done")) && no(ON.setOnboardingTask(NEHA, plan.id, taskOf(plan, "manager"), "done")));
const itPeople = S.getAllUsers().filter((u) => u.role === "it" && u.status !== "inactive").map((u) => u.id);
check("O8", "the IT task goes to IT, not to the Admins when IT has people", ON.onboardingTasksFor(AARAV).every((t) => t.ownerRole !== "it") === itPeople.length > 0);
check("O9", "a required task can't be skipped; an optional one needs a reason and HR", no(ON.setOnboardingTask(PRIYA, plan.id, plan.tasks[0].id, "skipped", "not needed"), "required") && no(ON.setOnboardingTask(PRIYA, plan.id, plan.tasks[6].id, "skipped", "")) && no(ON.setOnboardingTask(SNEHA, plan.id, plan.tasks[6].id, "skipped", "busy month")) && must(ON.setOnboardingTask(PRIYA, plan.id, plan.tasks[6].id, "skipped", "On leave then"), "skip").tasks[6].state === "skipped");
must(ON.setOnboardingTask(NEHA, plan.id, taskOf(plan, "employee"), "done"), "own");
check("O10", "with a required task open the plan stays open", ON.getOnboarding(PRIYA, plan.id).status === "open");
let last;
for (const t of plan.tasks.slice(0, 6)) if (ON.getOnboarding(PRIYA, plan.id).tasks.find((x) => x.id === t.id).state === "open") { check(`O11${t.id}`, "still open before the last required task", ON.getOnboarding(PRIYA, plan.id).status === "open"); last = ON.setOnboardingTask(t.ownerRole === "employee" ? NEHA : PRIYA, plan.id, t.id, "done"); }   // FIN (D19): the joiner settles their own tasks
check("O12", "the last required task completes it, once, with an audit row", last.completed && ON.getOnboarding(PRIYA, plan.id).status === "complete" && kinds().filter((k) => k === "onboarding-completed").length === 1);
check("O13", "opening a required task again opens the plan", (ON.setOnboardingTask(PRIYA, plan.id, "T1", "open"), ON.getOnboarding(PRIYA, plan.id).status === "open" && ON.getOnboarding(PRIYA, plan.id).completedAt === null));
check("O14", "joining this week: Om (10 Dec), not Neha (next Monday)", j(ON.joiningThisWeek(PRIYA, TODAY).map((u) => u.id)) === j([OM]) && ON.joiningThisWeek(SNEHA, TODAY).length === 0);

section("X  exit");
check("X1", "30 days for every type until HR changes one", j(EX.noticeSettings()) === j({ "Full-time": 30, Contract: 30, Intern: 30 }) && EX.proposedLastDay(ROHAN, TODAY) === "2027-01-10" && no(EX.setNoticeDays(SNEHA, { Intern: 7 })) && no(EX.setNoticeDays(PRIYA, { Intern: -1 })));
must(EX.setNoticeDays(PRIYA, { Intern: 15 }), "notice");
check("X2", "the checks: a reason, a date not in the past", no(EX.requestExit(ROHAN, { reason: "", lastDay: "2027-01-10" }, TODAY)) && no(EX.requestExit(ROHAN, { reason: "Health", lastDay: "2026-12-01" }, TODAY), "past") && no(EX.requestExit(ROHAN, { reason: "Other", lastDay: "2027-01-10" }, TODAY)));
const rs = must(EX.requestExit(ROHAN, { reason: "A new job", lastDay: "2026-12-11", note: "" }, TODAY), "resign");
check("X3", "one at a time", no(EX.requestExit(ROHAN, { reason: "Health", lastDay: "2027-01-10" }, TODAY), "already"));
check("X4", "it waits for the resolver's approver, the manager: nobody else may decide", AP.approverFor(ROHAN, "exit").approverId === SNEHA && EX.exitsWaitingFor(SNEHA).length === 1 && [PRIYA, AARAV, KABIR, ANANYA, ROHAN].every((v) => !EX.mayDecideExit(v, rs)) && no(EX.decideExit(rs.id, ANANYA, "approve")) && no(EX.decideExit(rs.id, PRIYA, "approve")) && EX.getExitRequest(rs.id).status === "waiting-manager");
check("X5", "a rejection needs a note", no(EX.decideExit(rs.id, SNEHA, "reject", "")));
must(EX.decideExit(rs.id, SNEHA, "approve"), "mgr");
check("X6", "then HR: the manager can't do HR's stage, Rohan never", EX.getExitRequest(rs.id).status === "waiting-hr" && no(EX.decideExit(rs.id, SNEHA, "approve")) && no(EX.decideExit(rs.id, ROHAN, "approve")) && no(EX.startExitPlan(PRIYA, rs.id, "OT-3"), "approved first"));
must(EX.decideExit(rs.id, PRIYA, "approve", "", { lastDay: "2026-12-11" }), "hr");
check("X7", "withdrawing after approval and on the last day is not possible", !EX.mayWithdrawExit(EX.getExitRequest(rs.id), TODAY) && no(EX.withdrawExit(rs.id, ROHAN, "", TODAY)));
const xp = must(EX.startExitPlan(PRIYA, rs.id, "OT-3"), "plan");
check("X8", "the plan has the General exit tasks, due from the last day; one plan", xp.tasks.length === 8 && xp.tasks[0].due === "2026-12-06" && no(EX.startExitPlan(PRIYA, rs.id, "OT-3"), "already"));
check("X9", "the manager and the person see their own tasks; no settlement; Finance its clearance", EX.getExitPlan(SNEHA, xp.id).tasks.every((t) => t.ownerRole === "manager") && EX.getExitPlan(ROHAN, xp.id).tasks.every((t) => t.ownerRole === "employee") && EX.getExitPlan(KABIR, xp.id).tasks.every((t) => t.ownerRole === "finance") && EX.getExitPlan(ANANYA, xp.id) === null);
check("X10", "Complete exit waits for every required task", no(EX.completeExit(PRIYA, xp.id, {}, TODAY), "still open") && S.getUser(ROHAN).status !== "inactive");
const idOf = (kind, n = 0) => xp.tasks.filter((t) => t.kind === kind)[n].id;
const heldNow = AR.assetsHeldBy(ROHAN), register = AR.listAssets(AARAV, { status: "assigned" }).filter((a) => a.holderId === ROHAN);
check("X11", "the asset return follows the register", heldNow === register.length && (heldNow === 0 || no(EX.setExitTask(PRIYA, xp.id, idOf("asset"), "done"), "still with")));
for (const a of register) must(AR.returnAsset(itPeople[0] ?? AARAV, a.id, { date: TODAY, condition: "good", note: "Exit" }, NOW), "return asset");
check("X12", "with nothing held it can be done", EX.setExitTask(PRIYA, xp.id, idOf("asset"), "done").ok === true);
check("X13", "the interview and the settlement are done by saving them", no(EX.setExitTask(PRIYA, xp.id, idOf("interview"), "done"), "interview") && no(EX.setExitTask(PRIYA, xp.id, idOf("settlement"), "done"), "settlement"));
const iv = { reason: "A new job", ratings: { role: 4, manager: 5, growth: 2, pay: 3, culture: 4 }, comments: "Secret words about growth" };
check("X14", "ratings are 1 to 5; only HR records one", no(EX.saveInterview(PRIYA, xp.id, { ...iv, ratings: { ...iv.ratings, pay: 6 } })) && no(EX.saveInterview(SNEHA, xp.id, iv)) && no(EX.saveInterview(ROHAN, xp.id, iv)));
must(EX.saveInterview(PRIYA, xp.id, iv), "interview");
check("X15", "HR and the Admin read it; the person, the manager, Finance and a colleague never", EX.getInterview(PRIYA, xp.id).comments === iv.comments && EX.getInterview(AARAV, xp.id) && [ROHAN, SNEHA, KABIR, ANANYA].every((v) => EX.getInterview(v, xp.id) === null));
check("X16", "saving it does its task and the audit never quotes it", EX.getExitPlan(PRIYA, xp.id).tasks.find((t) => t.kind === "interview").state === "done" && !j(AU.allEvents()).includes("Secret words"));
const draft = EX.settlementDraft(PRIYA, xp.id, TODAY);
check("X17", "the settlement draft comes from the records; others get none", draft.lastDay === "2026-12-11" && draft.noticeServed === 0 && draft.noticeDays === 30 && typeof draft.leaveDays === "number" && draft.advancesDue === 0 && EX.settlementDraft(SNEHA, xp.id, TODAY) === null);
must(EX.saveSettlement(PRIYA, xp.id, { noticeServed: 0, leaveDays: 2.5, advancesDue: 0, note: "Laptop back" }), "settle");
check("X18", "the settlement is HR's to see", EX.getExitPlan(PRIYA, xp.id).settlement.leaveDays === 2.5 && EX.getExitPlan(SNEHA, xp.id).settlement === null && EX.getExitPlan(ROHAN, xp.id).settlement === null);
for (const t of EX.getExitPlan(PRIYA, xp.id).tasks.filter((x) => x.state === "open" && x.ownerRole !== "finance")) must(EX.setExitTask(PRIYA, xp.id, t.id, "done"), t.title);
check("X19", "with only Finance's clearance open it still refuses", no(EX.completeExit(PRIYA, xp.id, {}, TODAY), "Finance clearance") && EX.getExitPlan(PRIYA, xp.id).status === "open");
must(EX.setExitTask(KABIR, xp.id, EX.getExitPlan(KABIR, xp.id).tasks[0].id, "done"), "finance");
check("X20", "only HR completes", no(EX.completeExit(SNEHA, xp.id, {}, TODAY)) && no(EX.completeExit(ROHAN, xp.id, {}, TODAY)));
const letters = EX.exitLetterChoices();
const done = EX.completeExit(PRIYA, xp.id, { letters: [letters.find((l) => l.kind === "relieving").id] }, TODAY);
const gone = S.getUser(ROHAN);
check("X21", "Complete exit on the last day: inactive from it, through the store, never deleted", done.ok && gone && gone.status === "inactive" && S.leavingDate(gone) === "2026-12-11" && EX.getExitRequest(rs.id).status === "completed", j(done.error ?? gone.status));
check("X22", "the job history has the row", EH.jobHistoryFor(PRIYA, ROHAN).some((c) => c.field === "status" && EH.changeWords(c) === "Status: Active to Left" && c.effective === "2026-12-11"));
check("X23", "the relieving letter is issued with the last working day in it", done.record.lettersIssued.length === 1 && LT.allLetters().at(-1).userId === ROHAN && LT.allLetters().at(-1).text.includes("11 December 2026"), j([done.lettersRefused, LT.allLetters().at(-1)?.text.slice(0, 300)]));
check("X24", "the trail has every step", ["exit-requested", "exit-approved", "exit-plan-started", "exit-task-done", "exit-interview-saved", "exit-settlement-saved", "exit-completed", "letter-issued"].every((k) => kinds().includes(k)));
check("X25", "the directory no longer lists them", !DI.directoryRows(ANANYA, {}).some((r) => r.id === ROHAN));
// ahead of the last day
const r2 = must(EX.requestExit(OM, { reason: "Higher studies", lastDay: "2026-12-18" }, TODAY), "om");
check("X26", "withdrawing before approval is free", must(EX.withdrawExit(r2.id, OM, "Changed my mind", TODAY), "w").status === "withdrawn");
const r3 = must(EX.requestExit(OM, { reason: "Higher studies", lastDay: "2026-12-18" }, TODAY), "om2");
must(EX.decideExit(r3.id, SNEHA, "approve"), "m"); must(EX.decideExit(r3.id, PRIYA, "approve", "", { lastDay: "2026-12-16" }), "h");
check("X27", "HR's date wins; what they asked for is kept", EX.getExitRequest(r3.id).lastDay === "2026-12-16" && EX.getExitRequest(r3.id).askedLastDay === "2026-12-18");
const slim = must(CL.saveChecklist(PRIYA, { kind: "exit", name: "Short exit", tasks: [{ title: "Hand over", ownerRole: "employee", dueOffsetDays: -1, required: true, kind: "task" }] }), "slim");
const p3 = must(EX.startExitPlan(PRIYA, r3.id, slim.id), "p3");
check("X28", "after approval withdrawing asks HR, and Complete exit waits for the answer", EX.withdrawExit(r3.id, OM, "Staying", TODAY).asks === true && EX.exitsWaitingFor(PRIYA).some((x) => x.id === r3.id && x.stage === "withdrawal") && (EX.setExitTask(OM, p3.id, "T1", "done"), no(EX.completeExit(PRIYA, p3.id, {}, TODAY), "withdraw")));
check("X29", "declined with a note, the resignation stands", no(EX.decideWithdrawal(r3.id, PRIYA, "decline", "")) && must(EX.decideWithdrawal(r3.id, PRIYA, "decline", "The replacement has signed"), "d").status === "approved");
EX.setExitTask(PRIYA, p3.id, "T1", "open");
check("X30", "HR moves the last day and the open tasks move with it", must(EX.setLastDay(PRIYA, r3.id, "2026-12-15"), "ld").lastDay === "2026-12-15" && EX.getExitPlan(PRIYA, p3.id).tasks[0].due === "2026-12-14");
EX.setExitTask(OM, p3.id, "T1", "done");
check("X31", "completed ahead of the day it is scheduled, and nothing changes yet", EX.completeExit(PRIYA, p3.id, { letters: [letters.find((l) => l.kind === "experience").id] }, TODAY).scheduled === true && S.getUser(OM).status !== "inactive" && EX.applyDueExits("2026-12-14").closed === 0);
NOW = RealDate.UTC(2026, 11, 15, 18, 0);
const due = EX.applyDueExits("2026-12-15");
check("X32", "on the day it closes by itself, once", due.closed === 1 && S.getUser(OM).status === "inactive" && EX.applyDueExits("2026-12-15").closed === 0 && EX.getExitPlan(PRIYA, p3.id).status === "complete", j(due));
NOW = RealDate.UTC(2026, 11, 11, 18, 0);
const top = must(EX.requestExit(AARAV, { reason: "Retirement", lastDay: "2027-02-01" }, TODAY), "admin");
// QA-FIX 44: manager, then HR, always: with nobody on the route HR decides the manager stage, then the HR stage
check("X33", "nobody on the route: HR decides both stages, never their own", EX.exitsWaitingFor(PRIYA).find((x) => x.id === top.id)?.stage === "manager" && no(EX.decideExit(top.id, AARAV, "approve")) && must(EX.decideExit(top.id, PRIYA, "approve"), "t").status === "waiting-hr" && EX.exitsWaitingFor(PRIYA).find((x) => x.id === top.id)?.stage === "hr" && must(EX.decideExit(top.id, PRIYA, "approve"), "t2").status === "approved");
check("X34", "an agreed withdrawal ends it", (EX.withdrawExit(top.id, AARAV, "", TODAY), must(EX.decideWithdrawal(top.id, PRIYA, "agree"), "agree").status === "withdrawn"));

section("D  company documents");
const ONE = 1024 * 1024;
const f1 = { title: "Leave policy", category: "Policy", audience: "everyone", ackRequired: true, effective: "2026-12-01" };
check("D1", "only HR and the Admin add one; a file over 1 MB is refused in words, exactly 1 MB is fine", no(CD.saveCompanyDocument(SNEHA, f1, pdf())) && no(CD.saveCompanyDocument(PRIYA, f1, pdf(ONE + 1)), "The limit is 1 MB") && !box("company-documents") && no(CD.saveCompanyDocument(PRIYA, f1, { name: "x.txt", bytes: new Uint8Array([65, 66]) })));
const d1 = must(CD.saveCompanyDocument(PRIYA, f1, pdf(ONE)), "doc");
const d2 = must(CD.saveCompanyDocument(PRIYA, { ...f1, title: "Sales handbook", category: "Handbook", audience: "SAL", ackRequired: false }, pdf()), "doc2");
const office = OF.getOffices()[0], inOffice = S.getAllUsers().find((u) => u.status !== "inactive" && OF.officeIdOf(u.id) === office.id && u.role === "emp"), outOffice = S.getAllUsers().find((u) => u.status !== "inactive" && OF.officeIdOf(u.id) !== office.id && u.role === "emp");
const d3 = must(CD.saveCompanyDocument(PRIYA, { ...f1, title: "Office access", audience: `office:${office.id}`, ackRequired: false }, pdf()), "doc3");
const sees = (v, d) => CD.companyDocumentsFor(v, TODAY).some((x) => x.id === d.id);
const notSales = S.getAllUsers().find((u) => u.status !== "inactive" && u.department !== "SAL" && u.role === "emp").id, sales = S.getAllUsers().find((u) => u.status !== "inactive" && u.department === "SAL").id;
check("D2", "a document reaches its audience only, its file too", sees(sales, d2) && !sees(notSales, d2) && no(CD.companyFile(notSales, d2.id, null, TODAY), "access") && CD.companyFile(sales, d2.id, null, TODAY).ok && (!inOffice || sees(inOffice.id, d3)) && (!outOffice || !sees(outOffice.id, d3)));
check("D3", "a list never carries the contents", !j(CD.companyDocumentsFor(ANANYA, TODAY)).includes("base64") && !j(CD.allCompanyDocuments(PRIYA, TODAY)).includes("base64") && CD.allCompanyDocuments(SNEHA, TODAY) === null);
const ack = CD.acknowledgeDocument(ANANYA, d1.id, 1, TODAY);
check("D4", "an acknowledgement keeps its time and counts once", ack.ok && CD.acknowledgeDocument(ANANYA, d1.id, 1, TODAY).at === ack.at && box("doc-acknowledgements").list.length === 1 && CD.acknowledgementsOf(PRIYA, d1.id, TODAY).done === 1);
check("D5", "a document that doesn't ask, or isn't for them, can't be acknowledged", no(CD.acknowledgeDocument(sales, d2.id, 1, TODAY)) && no(CD.acknowledgeDocument(notSales, d2.id, 1, TODAY)));
check("D6", "who has not read it: HR only", CD.acknowledgementsOf(SNEHA, d1.id, TODAY) === null && CD.acknowledgementsOf(PRIYA, d1.id, TODAY).people.find((p) => p.id === ARJUN).at === null);
const rep = RP.runReport(PRIYA, "policy-acknowledgements", { status: "waiting" });
check("D7", "the report lists them; nobody else may run it", rep.ok && rep.rows.length === CD.acknowledgementsOf(PRIYA, d1.id, TODAY).total - 1 && !rep.rows.some((r) => r.person === S.getUser(ANANYA).name) && [SNEHA, KABIR, ANANYA].every((v) => RP.runReport(v, "policy-acknowledgements", {}).ok === false));
const n1 = CD.nudgeReaders(PRIYA, d1.id, TODAY);
check("D8", "a nudge reaches those who have not read, once", n1.sent === rep.rows.length && CD.nudgeReaders(PRIYA, d1.id, TODAY).sent === 0 && CD.nudgesFor(ARJUN, TODAY).length === 1 && CD.nudgesFor(ANANYA, TODAY).length === 0 && no(CD.nudgeReaders(SNEHA, d1.id, TODAY)));
CD.acknowledgeDocument(ARJUN, d1.id, 1, TODAY);
check("D9", "reading it ends the nudge", CD.nudgesFor(ARJUN, TODAY).length === 0);
must(CD.addDocumentVersion(PRIYA, d1.id, { effective: "2026-12-11", note: "New carry-over rule" }, pdf(300)), "v2");
check("D10", "a new version asks everyone again; the old acknowledgement stays with the old version", CD.companyDocumentsFor(ANANYA, TODAY).find((d) => d.id === d1.id).acknowledgedAt === null && CD.acknowledgementsOf(PRIYA, d1.id, TODAY).done === 0 && box("doc-acknowledgements").list.length === 2 && no(CD.acknowledgeDocument(ANANYA, d1.id, 1, TODAY), "newer"));
check("D11", "old versions are kept for HR, not for a reader", CD.companyFile(PRIYA, d1.id, 1, TODAY).ok && no(CD.companyFile(ANANYA, d1.id, 1, TODAY)) && CD.allCompanyDocuments(PRIYA, TODAY).find((d) => d.id === d1.id).versions.length === 2);
must(CD.addDocumentVersion(PRIYA, d1.id, { effective: "2027-01-01" }, pdf(310)), "v3");
check("D12", "a version for later takes over on its day", CD.companyDocumentsFor(ANANYA, TODAY).find((d) => d.id === d1.id).current.n === 2 && CD.companyDocumentsFor(ANANYA, "2027-01-01").find((d) => d.id === d1.id).current.n === 3);
check("D13", "an archived one is gone for readers", (CD.setDocumentArchived(PRIYA, d2.id, true), !sees(sales, d2)));

section("M  my documents");
check("M1", "1 MB here too", no(MD.addMyDocument(ANANYA, { type: "ID proof" }, pdf(ONE + 1)), "1 MB"));
const m1 = must(MD.addMyDocument(ANANYA, { type: "ID proof", title: "Zephyrpassport", expiresOn: "2026-12-30" }, pdf(500, "zephyrpassport.pdf")), "mine");
const mgr = S.getUser(ANANYA).reportingManagerId;
check("M2", "the person, HR and the Admin see it; a colleague, Finance and a manager without users:view never", MD.myDocuments(ANANYA, ANANYA).length === 1 && MD.myDocuments(PRIYA, ANANYA).length === 1 && MD.myDocuments(AARAV, ANANYA).length === 1 && [ARJUN, KABIR, SNEHA].every((v) => MD.myDocuments(v, ANANYA) === null && no(MD.myDocumentFile(v, ANANYA, m1.id), "access")) && (!mgr || RO.hasPermission(S.getUser(mgr), "users:view") || MD.myDocuments(mgr, ANANYA) === null));
check("M3", "opening someone's is in the trail; opening your own is not", (MD.myDocumentFile(ANANYA, ANANYA, m1.id), kinds()[0] !== "my-document-viewed") && (MD.myDocumentFile(PRIYA, ANANYA, m1.id), kinds()[0] === "my-document-viewed"));
const herName = S.getUser(ANANYA).name;
const everywhere = [ARJUN, PRIYA].map((v) => j([DI.directoryRows(v, {}), SD.searchPeople(v, herName), SD.searchEmployees(v, herName), SD.searchLetters(v, herName), SD.searchPeople(v, "zephyr"), SD.searchEmployees(v, "zephyr"), SD.searchLetters(v, "zephyr"), SD.myMore(v, "zephyr"), CA.calendarItems(v, "2026-12-01", "2026-12-31", {})])).join();
check("M4", "not in the directory, the search or the calendar", everywhere.includes(herName) && !/zephyrpassport|MD-1|ID proof/i.test(everywhere));
const docRem = (v) => RM.remindersFor(v, TODAY).filter((r) => r.rule === "documentExpiring");
check("M5", "19 days before it expires: a reminder for the person and HR, not the manager", docRem(ANANYA).length === 1 && docRem(ANANYA)[0].text.startsWith("Your document (id proof) expires in 19") && docRem(PRIYA).length === 1 && docRem(SNEHA).length === 0 && docRem(ARJUN).length === 0);
check("M6", "it can be dismissed", (RM.dismissReminder(ANANYA, docRem(ANANYA)[0].key), docRem(ANANYA).length === 0 && docRem(PRIYA).length === 1));
check("M7", "a person removes only their own", no(MD.removeMyDocument(PRIYA, m1.id)) && MD.myDocuments(ANANYA, ANANYA).length === 1);

section("A  announcements");
const post = { title: "Fire drill on Monday", body: "Line one\nSee https://example.com", audience: "everyone" };
const dr = must(AN.saveAnnouncementDraft(PRIYA, { ...post, importance: "urgent", needsConfirm: true }), "draft");
check("A1", "a draft is its author's alone", dr.state === "draft" && AN.getAnnouncement(PRIYA, dr.id) && AN.getAnnouncement(AARAV, dr.id) === null && AN.getAnnouncement(ANANYA, dr.id) === null && !AN.allAnnouncements(AARAV).some((p) => p.id === dr.id) && !AN.announcementsFor(ANANYA).some((p) => p.id === dr.id) && no(AN.publishAnnouncement(AARAV, dr.id)) && AN.syncAnnouncementNotices(ANANYA) === 0);
const live = must(AN.publishAnnouncement(PRIYA, dr.id), "publish");
check("A2", "published, it is there, with its importance", live.state === "live" && AN.announcementsFor(ANANYA).find((p) => p.id === dr.id).importance === "urgent");
const later = must(AN.postAnnouncement(PRIYA, { ...post, title: "Holiday list", startsOn: "2026-12-20" }), "later");
check("A3", "one that starts later waits for its day", later.state === "scheduled" && !AN.announcementsFor(ANANYA).some((p) => p.id === later.id) && AN.announcementsFor(ANANYA, RealDate.UTC(2026, 11, 20, 12)).some((p) => p.id === later.id) && no(AN.postAnnouncement(PRIYA, { ...post, startsOn: "2026-12-20", expiresOn: "2026-12-15" })));
const dep = must(AN.postAnnouncement(PRIYA, { ...post, title: "Sales only", audience: "SAL" }), "dep"), off = must(AN.postAnnouncement(PRIYA, { ...post, title: "Office only", audience: `office:${office.id}` }), "off");
check("A4", "a post reaches its department or office only", AN.announcementsFor(sales).some((p) => p.id === dep.id) && !AN.announcementsFor(notSales).some((p) => p.id === dep.id) && AN.getAnnouncement(notSales, dep.id) === null && (!inOffice || AN.announcementsFor(inOffice.id).some((p) => p.id === off.id)) && (!outOffice || !AN.announcementsFor(outOffice.id).some((p) => p.id === off.id)));
AN.markAnnouncementRead(ANANYA, dr.id); AN.markAnnouncementRead(ANANYA, dr.id); AN.markAnnouncementRead(PRIYA, dr.id);
const c1 = AN.readCountOf(PRIYA, dr.id), people = S.getAllUsers().filter((u) => u.status !== "inactive").length - 1;
check("A5", "one person counts once, the poster not at all", c1.read === 1 && c1.confirmed === 0 && c1.total === people, j(c1));
must(AN.confirmAnnouncement(ANANYA, dr.id), "confirm"); must(AN.confirmAnnouncement(ANANYA, dr.id), "again"); must(AN.confirmAnnouncement(ARJUN, dr.id), "arjun");
check("A6", "confirming counts as read, once each", j(AN.readCountOf(PRIYA, dr.id)) === j({ read: 2, confirmed: 2, total: people }) && kinds().filter((k) => k === "announcement-confirmed").length === 2);
check("A7", "the count is the poster's alone", AN.readCountOf(AARAV, dr.id) === null && AN.readCountOf(ANANYA, dr.id) === null);
check("A8", "someone outside the audience leaves no read", (AN.markAnnouncementRead(notSales, dep.id), AN.readCountOf(PRIYA, dep.id).read === 0 && !AN.readStateOf(notSales).read[dep.id]));
must(AN.editAnnouncement(PRIYA, dr.id, { body: "New words" }), "edit");
check("A9", "an edit keeps the words before it", AN.getAnnouncement(PRIYA, dr.id).history.length === 1 && AN.getAnnouncement(PRIYA, dr.id).history[0].body === post.body);
check("A10", "taken down, it is gone for everyone and kept for HR", (AN.endAnnouncement(PRIYA, dr.id), !AN.announcementsFor(ANANYA).some((p) => p.id === dr.id) && AN.allAnnouncements(PRIYA).find((p) => p.id === dr.id).state === "ended"));
check("A11", "employees can't post", no(AN.saveAnnouncementDraft(ANANYA, post)) && no(AN.postAnnouncement(SNEHA, post)));

section("W  reads write nothing; nobody's record is rewritten");
snap = snapshot();
for (const v of [AARAV, PRIYA, KABIR, ANANYA, SNEHA, ARJUN]) {
  CL.checklistTemplates("exit"); ON.onboardingPlans(v); ON.myOnboarding(v); ON.onboardingTasksFor(v); ON.onboardingCandidates(v, TODAY); EX.exitRequests(v); EX.exitPlans(v); EX.exitTasksFor(v); EX.exitsWaitingFor(v); EX.noticeSettings();
  CD.companyDocumentsFor(v, TODAY); CD.allCompanyDocuments(v, TODAY); CD.nudgesFor(v, TODAY); MD.myDocuments(v, v); MD.peopleWithDocuments(v); RM.remindersFor(v, TODAY); AN.announcementsFor(v); AN.allAnnouncements(v); AN.readStateOf(v); AN.readCountOf(v, "AN-1");
}
check("W1", "every read leaves storage as it was", snapshot() === snap);
const was = new Map(JSON.parse(usersAtStart).map((u) => [u.id, j(u)]));
const moved = S.getAllUsers().filter((u) => was.has(u.id) && was.get(u.id) !== j(u)).map((u) => u.id);
check("W2", "only the person whose fields and exit were saved differs", j(moved) === j([ROHAN]), j(moved));
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
