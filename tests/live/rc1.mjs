// usage: node rc1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// RC1: recruitment (docs/recruitment.md): openings, candidates, interviews and blind scorecards, offers, joiner drafts, referrals, reports.
//   P  one new permission (169 in 65 modules); audit kinds and their areas; the notification events; the workflow table's two kinds
//   Q  openings: who raises one, the checks, the whole route, nobody decides their own, the budget band's readers, hold, close, filled
//   C  candidates: adding, duplicates, the scope (recruiter, hiring manager, interviewer, nobody else), moves and their rules, retention
//   I  interviews: scheduling, the panel, the calendar, moving and cancelling; scorecards: blind, locked, corrections; the outcome
//   O  offers: the pay in its own key, the route, who reads what, the letter, the answer, the joiner draft (no account is made)
//   F  referrals: what the referrer reads, the bonus and its dates
//   G  everywhere else: search, directory, org chart, reports, letters, audit rows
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
const U = await import("./js/data/users.js");
const AU = await import("./js/data/audit-trail.js");
const AL = await import("./js/data/audit-log.js");
const AP = await import("./js/data/approvers.js");
const WF = await import("./js/data/workflow-settings.js");
const NO = await import("./js/data/notification-settings.js");
const LT = await import("./js/data/letters.js");
const CAL = await import("./js/data/calendar.js");
const DIR = await import("./js/data/directory.js");
const ORG = await import("./js/data/org-chart.js");
const SE = await import("./js/data/search-data.js");
const RE = await import("./js/data/reports.js");
const ST = await import("./js/data/rec-settings.js");
const RQ = await import("./js/data/rec-requisitions.js");
const CN = await import("./js/data/rec-candidates.js");
const IV = await import("./js/data/rec-interviews.js");
const OF = await import("./js/data/rec-offers.js");
const RF = await import("./js/data/rec-referrals.js");
const NT = await import("./js/data/rec-notices.js");
const RR = await import("./js/data/rec-reports.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", DIVYA = "EMP-1061", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const snapshot = () => j([...mem.entries()].sort());
const fresh = (date = "2026-12-15") => { mem.clear(); clock(date); S.getAllUsers(); for (const u of [SNEHA, KABIR]) patchUser(u, { reportingManagerId: AARAV }); };   // the seed has nobody above them
const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r; };
const no = (r, words = "") => r.ok === false && r.error.includes(words);
const patchUser = (id, changes) => { const b = box("users"); Object.assign(b.records.find((u) => u.id === id), changes); mem.set("officeos:users", j(b)); };
const pdf = (size = 200, name = "resume.pdf") => { const b = new Uint8Array(size).fill(0x20); b.set([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); return { name, bytes: b }; };
const ONE = 1024 * 1024;

const REQ = { designation: "Software Engineer", department: "ENG", officeId: "OFF-1", headcount: 1, employmentType: "Full-time", reason: "new", level: "Mid", startDate: "2027-02-01", description: "Builds and looks after the web app with the team.", skills: "React, Testing", budgetMin: 1111000, budgetMax: 1777000 };
const open = (who = SNEHA, fields = {}) => {
  const r = must(RQ.saveRequisition(who, { ...REQ, ...fields }), "save");
  must(RQ.sendRequisition(who, r.id), "send");
  for (const by of [RQ.requisitionRoute(RQ.rawRequisition(r.id)).approverId ?? PRIYA, PRIYA, who === KABIR ? AARAV : KABIR]) RQ.decideRequisition(r.id, by, "approve");   // the order itself is Q5 to Q9
  if (RQ.rawRequisition(r.id).status !== "approved") throw new Error("the opening isn't open");
  return r.id;
};
const PERSON = { name: "Zoya Qureshi", email: "zoya.q@mail.test", phone: "+91 98765 43210", company: "Bluepeak Labs", currentRole: "Frontend developer", experience: 4.5, source: "portal", notes: "Prefers a late start NOTEWORD", tags: "react, remote" };
const add = (req, extra = {}, opts = {}) => must(CN.saveCandidate(PRIYA, { ...PERSON, ...extra }, { requisitionId: req, file: pdf(), ...opts }), "candidate").id;
const move = (c, r, ...stages) => stages.forEach((s) => must(CN.moveStage(PRIYA, c, r, s), `move ${s}`));
const SLOT = { name: "Technical round", mode: "video", date: "2026-12-16", time: "10:00", minutes: 60, place: "https://meet.test/abc", panel: [ARJUN, VIKRAM] };
const slot = (c, r, extra = {}) => must(IV.scheduleInterview(PRIYA, { candidateId: c, requisitionId: r, ...SLOT, ...extra }), "interview").id;
const SCORE = { ratings: { skills: 4, communication: 3, culture: 5, "problem-solving": 4 }, recommendation: "hire", comment: "Clear answers COMMENTWORD" };
const OFFER = { designation: "Software Engineer", department: "ENG", officeId: "OFF-1", joiningDate: "2027-01-15", ctc: 1444000, ctcNote: "PAYNOTE fixed", templateId: "LT-1" };
const offerReady = (c, r) => { const o = must(OF.prepareOffer(PRIYA, c, r, OFFER), "offer"); must(OF.decideOffer(o.id, AARAV, "approve"), "hr"); must(OF.decideOffer(o.id, KABIR, "approve"), "fin"); return o.id; };

// ---------- P ----------
section("P  permission, audit kinds, events, workflow table");
fresh();
const counts = Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length]));
check("P1", "one new permission, recruitment:manage: 169 in 65 modules (Admin 168, HR 102, Finance 76, Employee 43, IT 58)", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(counts) === j({ admin: 168, hr: 102, fin: 76, emp: 43, it: 58 }), j(counts));
check("P2", "HR and the Admin hold it, nobody else", [AARAV, PRIYA].every((u) => RO.hasPermission(S.getUser(u), "recruitment:manage")) && [KABIR, SNEHA, ROHAN].every((u) => !RO.hasPermission(S.getUser(u), "recruitment:manage")));
const REC = AU.AUDIT_KINDS.filter((k) => k.startsWith("rec-"));
check("P3", "every recruitment audit kind has a label; the settings one is in the Admin area, the rest under People", REC.length === 31 && REC.every((k) => AU.AUDIT_LABEL[k] && AL.areaOf(k) === (k === "rec-settings-changed" ? "Admin" : "People")), REC.length);
check("P4", "four new notification events: openings and offers to approve is always on, the others can be muted", j(["hiring-approvals", "interviews", "scorecards", "rec-decisions"].map((id) => Boolean(NO.NOTIFICATION_EVENTS.find((e) => e.id === id)?.locked))) === j([true, false, false, false]) && no(NO.setMuted(PRIYA, "hiring-approvals", true)) && NO.setMuted(ARJUN, "interviews", true).ok);
const T = WF.workflowTable(AARAV), tr = T.find((x) => x.kind === "requisition"), to = T.find((x) => x.kind === "offer");
check("P5", "both kinds are in the Approval workflows table with their routes and days", j(tr.route) === j(["Manager", "HR", "Finance"]) && tr.rules.slaDays === 3 && tr.rules.delegation && !tr.locked && j(to.route) === j(["HR", "Finance"]) && to.rules.slaDays === 2);
check("P6", "the offer's way is fixed: no edit, no reset, nobody hands it on; the opening's can be changed", Boolean(to.locked) && no(WF.saveWorkflow(AARAV, "offer", { slaDays: 4 }), "fixed") && no(WF.resetWorkflow(AARAV, "offer")) && WF.saveWorkflow(AARAV, "requisition", { slaDays: 5 }).ok
  && AP.delegationProblem(SNEHA, { toId: AARAV, from: "2026-12-16", to: "2026-12-17", kinds: ["offer"] })?.field === "kinds" && AP.delegationProblem(SNEHA, { toId: AARAV, from: "2026-12-16", to: "2026-12-17", kinds: ["requisition"] })?.field !== "kinds");

// ---------- Q ----------
section("Q  openings");
fresh();
check("Q1", "only someone who manages people can ask for one", no(RQ.saveRequisition(ROHAN, REQ), "manages people") && no(RQ.saveRequisition(DIVYA, REQ)) && !box("rec-requisitions"));
const bad = (f) => { const r = RQ.saveRequisition(SNEHA, { ...REQ, ...f }); return r.ok ? "saved" : r.field; };
check("Q2", "each field is checked and named", j([bad({ designation: "Wizard" }), bad({ department: "ZZ" }), bad({ officeId: "OFF-99" }), bad({ headcount: 0 }), bad({ headcount: 1.5 }), bad({ employmentType: "x" }), bad({ reason: "" }), bad({ reason: "replacement" }), bad({ level: "Guru" }), bad({ startDate: "2026-02-30" }), bad({ startDate: "2026-12-14" }), bad({ description: "short" }), bad({ description: "<script>alert(1)</script> and more text" }), bad({ skills: Array(16).fill(0).map((_, i) => `s${i}`) }), bad({ budgetMin: 5, budgetMax: 4 }), bad({ budgetMin: "", budgetMax: 4 })])
  === j(["designation", "department", "officeId", "headcount", "headcount", "employmentType", "reason", "replacesUserId", "level", "startDate", "startDate", "description", "description", "skills", "budgetMax", "budgetMin"]));
const d1 = must(RQ.saveRequisition(SNEHA, REQ), "draft").id;
check("Q3", "a draft is its requester's alone", RQ.requisitionFor(SNEHA, d1) && [PRIYA, AARAV, KABIR, ROHAN].every((u) => RQ.requisitionFor(u, d1) === null) && RQ.requisitionsFor(PRIYA).length === 0);
check("Q4", "it can be changed and deleted only by them, only while a draft", no(RQ.saveRequisition(KABIR, REQ, d1)) && RQ.saveRequisition(SNEHA, { ...REQ, headcount: 2 }, d1).ok && no(RQ.deleteDraft(PRIYA, d1)) && no(RQ.sendRequisition(AARAV, d1)));
must(RQ.sendRequisition(SNEHA, d1), "send");
check("Q5", "sent: with the requester's own manager first", RQ.rawRequisition(d1).status === "waiting-manager" && RQ.requisitionRoute(RQ.rawRequisition(d1)).approverId === S.getUser(SNEHA).reportingManagerId && no(RQ.saveRequisition(SNEHA, REQ, d1)) && no(RQ.deleteDraft(SNEHA, d1)), j(RQ.requisitionRoute(RQ.rawRequisition(d1))));
check("Q6", "its requester can't decide it; nor can a colleague, Finance or HR out of turn", [SNEHA, ROHAN, KABIR, PRIYA].every((u) => no(RQ.decideRequisition(d1, u, "approve"))) && j([SNEHA, PRIYA, KABIR, AARAV].map((u) => RQ.requisitionsWaitingFor(u).length)) === j([0, 0, 0, 1]));
must(RQ.decideRequisition(d1, AARAV, "approve"), "m");
check("Q7", "then HR, and it is not open yet", RQ.rawRequisition(d1).status === "waiting-hr" && RQ.openOpenings(ROHAN).length === 0 && no(RQ.decideRequisition(d1, KABIR, "approve")));
RQ.decideRequisition(d1, PRIYA, "approve");
check("Q8", "then Finance; not open until Finance has approved, and HR can't do that stage", RQ.rawRequisition(d1).status === "waiting-finance" && RQ.openOpenings(ROHAN).length === 0 && no(RQ.decideRequisition(d1, PRIYA, "approve")) && RQ.rawRequisition(d1).approvedOn === null);
RQ.decideRequisition(d1, KABIR, "approve");
check("Q9", "approved: three decisions in order on record, and the day it opened", RQ.rawRequisition(d1).status === "approved" && RQ.rawRequisition(d1).approvedOn === "2026-12-15" && j(RQ.rawRequisition(d1).history.map((h) => h.what)) === j(["sent", "approved-manager", "approved-hr", "approved"]));
check("Q10", "the budget band: the requester, HR, the Admin and Finance read it; a colleague reads nothing, and the public facts have none", [SNEHA, PRIYA, AARAV, KABIR].every((u) => RQ.requisitionFor(u, d1)?.budget?.max === 1777000) && [ROHAN, ARJUN, VIKRAM].every((u) => RQ.requisitionFor(u, d1) === null) && !/1777000|budget|reason|replaces/.test(j(RQ.openOpenings(ROHAN))));
const own = must(RQ.saveRequisition(KABIR, { ...REQ, department: "FIN", designation: "Accountant" }), "own").id;
must(RQ.sendRequisition(KABIR, own), "send");
if (RQ.rawRequisition(own).status === "waiting-manager") must(RQ.decideRequisition(own, RQ.requisitionRoute(RQ.rawRequisition(own)).approverId ?? PRIYA, "approve"), "m2");
if (RQ.rawRequisition(own).status === "waiting-hr") must(RQ.decideRequisition(own, PRIYA, "approve"), "h2");
check("Q11", "Finance's own opening can't be approved by themselves at the Finance stage", RQ.rawRequisition(own).status === "waiting-finance" && no(RQ.decideRequisition(own, KABIR, "approve")) && RQ.requisitionsWaitingFor(KABIR).length === 0 && RQ.decideRequisition(own, AARAV, "approve").ok);
const d3 = must(RQ.saveRequisition(SNEHA, REQ), "d3").id; must(RQ.sendRequisition(SNEHA, d3), "send");
check("Q12", "rejecting needs a reason; it ends there", no(RQ.decideRequisition(d3, AARAV, "reject"), "why") && RQ.decideRequisition(d3, AARAV, "reject", "Not this quarter").ok && RQ.rawRequisition(d3).status === "rejected" && no(RQ.decideRequisition(d3, PRIYA, "approve")));
check("Q13", "on hold and closed need a reason; the requester or a recruiter; held is not open", no(RQ.holdRequisition(ROHAN, d1, "wait a bit")) && no(RQ.holdRequisition(SNEHA, d1, "")) && RQ.holdRequisition(SNEHA, d1, "Budget review").ok && RQ.openOpenings(ROHAN).every((o) => o.id !== d1) && RQ.resumeRequisition(PRIYA, d1).ok && RQ.openOpenings(ROHAN).some((o) => o.id === d1));
check("Q14", "the old rules stay on one sent before a change; one sent after carries the new", RQ.rawRequisition(d1).workflow === undefined && WF.saveWorkflow(AARAV, "requisition", { rejectNeedsComment: false }).ok && (() => { const x = must(RQ.saveRequisition(SNEHA, REQ), "x").id; RQ.sendRequisition(SNEHA, x); return RQ.rawRequisition(x).workflow?.rejectNeedsComment === false && RQ.decideRequisition(x, AARAV, "reject").ok; })());
patchUser(SNEHA, { reportingManagerId: null });
const d4 = must(RQ.saveRequisition(SNEHA, REQ), "d4").id; must(RQ.sendRequisition(SNEHA, d4), "send");
check("Q14b", "nobody above the requester: HR decides that stage, then it still needs Finance", RQ.requisitionRoute(RQ.rawRequisition(d4)).approverId === null && no(RQ.decideRequisition(d4, KABIR, "approve")) && RQ.decideRequisition(d4, PRIYA, "approve").ok && RQ.rawRequisition(d4).status === "waiting-finance" && RQ.decideRequisition(d4, KABIR, "approve").ok && RQ.rawRequisition(d4).status === "approved");
patchUser(ROHAN, { status: "inactive", dateOfLeaving: "2026-12-10" });
check("Q15", "a replacement names someone who left the requester's team", RQ.leaverChoices(SNEHA).some((u) => u.id === ROHAN) && !RQ.leaverChoices(KABIR).some((u) => u.id === ROHAN) && RQ.saveRequisition(SNEHA, { ...REQ, reason: "replacement", replacesUserId: ROHAN }).ok);

// ---------- C ----------
section("C  candidates and the pipeline");
fresh();
const R1 = open(), R2 = open(KABIR, { department: "FIN", designation: "Accountant" });
check("C1", "only recruiters add one", [SNEHA, KABIR, ROHAN, DIVYA].every((u) => no(CN.saveCandidate(u, PERSON, { requisitionId: R1 }))) && !box("rec-candidates"));
const cbad = (f, o = {}) => { const r = CN.saveCandidate(PRIYA, { ...PERSON, ...f }, { requisitionId: R1, ...o }); return r.ok ? "saved" : r.field; };
check("C2", "each field is checked; a resume over 1 MB or of another type is refused", j([cbad({ name: "" }), cbad({ email: "x@" }), cbad({ phone: "12" }), cbad({ experience: 61 }), cbad({ experience: 1.3 }), cbad({ source: "moon" }), cbad({ notes: "<b>" }), cbad({ tags: Array(11).fill(0).map((_, i) => `t${i}`) }), cbad({}, { file: pdf(ONE + 1) }), cbad({}, { file: { name: "r.docx", bytes: new Uint8Array([0x50, 0x4b, 3, 4, 0, 0]) } }), cbad({}, { requisitionId: "RQ-99" })])
  === j(["name", "email", "phone", "experience", "experience", "source", "notes", "tags", "resume", "resume", "requisitionId"]) && !box("rec-candidates"));
const C1 = add(R1), C2 = add(R2, { name: "Ishaan Bose", email: "ishaan@mail.test", currentRole: "Auditor" });
check("C3", "the resume is kept apart: no list carries it", box(`rec-resume:${C1}`)?.file?.data && !j(box("rec-candidates")).includes("base64") && CN.candidateFor(PRIYA, C1).resume.name === "resume.pdf");
const dup = CN.saveCandidate(PRIYA, { ...PERSON, name: "Z Qureshi", email: "ZOYA.Q@mail.test" }, { requisitionId: R1 });
check("C4", "the same e-mail warns with the other record, and nothing is saved or merged", no(dup) && j(dup.duplicates.map((d) => d.id)) === j([C1]) && box("rec-candidates").list.length === 2);
const C3 = add(R1, { name: "Z Qureshi" }, { allowDuplicate: true, mergeNote: "Same person, second CV" });
check("C5", "saved anyway: both records stay, with the note", box("rec-candidates").list.length === 3 && CN.candidateFor(PRIYA, C3).mergeNotes[0].note === "Same person, second CV" && CN.candidateFor(PRIYA, C1).duplicates[0].id === C3);
check("C6", "a colleague, another manager and the person's future teammates see no candidate at all", [ROHAN, ARJUN, VIKRAM, ANANYA, DIVYA].every((u) => CN.candidateFor(u, C1) === null && CN.candidatesFor(u).length === 0 && CN.resumeFor(u, C1) === null && CN.searchCandidates(u, "Zoya").length === 0));
check("C7", "the hiring manager sees their opening's candidates only", j(CN.candidatesFor(SNEHA).map((c) => c.id).sort()) === j([C1, C3]) && CN.candidateFor(SNEHA, C2) === null && CN.resumeFor(SNEHA, C2) === null && CN.candidateFor(KABIR, C1) === null && CN.candidateFor(KABIR, C2)?.name === "Ishaan Bose" && CN.candidatesFor(SNEHA, { requisitionId: R2 }).length === 0);
must(CN.linkOpening(PRIYA, C1, R2), "link");
check("C8", "someone on two openings: each manager reads their own application only", j(CN.candidateFor(SNEHA, C1).applications.map((a) => a.requisitionId)) === j([R1]) && j(CN.candidateFor(KABIR, C1).applications.map((a) => a.requisitionId)) === j([R2]) && CN.candidateFor(PRIYA, C1).applications.length === 2 && no(CN.linkOpening(PRIYA, C1, R2), "already"));
check("C9", "a manager isn't told who referred them, the merge notes or the retention date", !("referredBy" in CN.candidateFor(SNEHA, C1)) && !("mergeNotes" in CN.candidateFor(SNEHA, C1)) && !("retention" in CN.candidateFor(SNEHA, C1)));
check("C10", "only recruiters move someone; each move is written down with who and when", no(CN.moveStage(SNEHA, C1, R1, "screening")) && CN.moveStage(PRIYA, C1, R1, "screening", { note: "Phone call went well" }).ok && j(CN.rawCandidate(C1).applications[0].history.map((h) => [h.from, h.to, h.by])) === j([[null, "applied", PRIYA], ["applied", "screening", PRIYA]]));
check("C11", "Rejected needs a reason from the list, and words for Other", no(CN.moveStage(PRIYA, C3, R1, "rejected"), "why") && no(CN.moveStage(PRIYA, C3, R1, "rejected", { reason: "Because" })) && no(CN.moveStage(PRIYA, C3, R1, "rejected", { reason: "Other" }), "reason") && CN.rawCandidate(C3).applications[0].stage === "applied" && CN.moveStage(PRIYA, C3, R1, "rejected", { reason: "No answer" }).ok);
check("C12", "Hired needs the offer stage and an accepted offer", no(CN.moveStage(PRIYA, C1, R1, "hired"), "accepted") && (move(C1, R1, "interview", "offer"), no(CN.moveStage(PRIYA, C1, R1, "hired"), "accepted")) && CN.rawCandidate(C1).applications[0].stage === "offer");
must(RQ.holdRequisition(SNEHA, R1, "A pause"), "hold");
check("C13", "on an opening that isn't open nobody moves on, but they can be rejected", no(CN.moveStage(PRIYA, C3, R1, "screening"), "open") && no(CN.saveCandidate(PRIYA, { ...PERSON, email: "n@mail.test" }, { requisitionId: R1 }), "open") && CN.moveStage(PRIYA, C1, R1, "rejected", { reason: "The opening was filled" }).ok);
must(RQ.resumeRequisition(SNEHA, R1), "resume");
check("C14", "a recruiter changes details; the source of a referral stays; the history isn't touched", (() => { const was = j(CN.rawCandidate(C2).applications); return CN.saveCandidate(PRIYA, { ...PERSON, name: "Ishaan Bose", email: "ishaan@mail.test", notes: "x" }, { id: C2 }).ok && j(CN.rawCandidate(C2).applications) === was; })());
check("C15", "kept for 12 months after the last one ended, then marked to purge; nothing is deleted", CN.candidateFor(PRIYA, C3).retention.purgeOn === "2027-12-15" && !CN.candidateFor(PRIYA, C3).retention.toPurge && CN.candidateFor(PRIYA, C1).retention === null && (clock("2027-12-14"), !CN.candidateFor(PRIYA, C3).retention.toPurge) && (clock("2027-12-15"), CN.candidateFor(PRIYA, C3).retention.toPurge) && box("rec-candidates").list.length === 3);
clock("2026-12-15");
check("C16", "HR sets the months, the stage names, the criteria and the bonus; nobody else", no(ST.saveRecSettings(SNEHA, { retentionMonths: 2 })) && no(ST.saveRecSettings(PRIYA, { retentionMonths: 0 })) && no(ST.saveRecSettings(PRIYA, { stageLabels: { applied: "Same", screening: "same" } })) && ST.saveRecSettings(PRIYA, { retentionMonths: 1, stageLabels: { applied: "New" } }).ok && ST.stageLabel("applied") === "New" && ST.stageLabel("hired") === "Hired" && CN.candidateFor(PRIYA, C3).retention.purgeOn === "2027-01-15");
check("C17", "the audit row names the settings, never their values", AU.allEvents()[0].kind === "rec-settings-changed" && AU.allEvents()[0].detail === "stageLabels, retentionMonths", AU.allEvents()[0].detail);

// ---------- I ----------
section("I  interviews and blind scorecards");
fresh();
const A1 = open(), A2 = open(KABIR, { department: "FIN", designation: "Accountant" });
const Z = add(A1), Y = add(A1, { name: "Yash Dutta", email: "yash@mail.test" });
move(Z, A1, "screening", "interview"); move(Y, A1, "interview");
const ibad = (f, who = PRIYA) => { const r = IV.scheduleInterview(who, { candidateId: Z, requisitionId: A1, ...SLOT, ...f }); return r.ok ? "saved" : r.field ?? r.error; };
check("I1", "only recruiters schedule; the stage, the day, the time and the panel are checked", /recruiters/.test(ibad({}, SNEHA)) && j([ibad({ name: "" }), ibad({ mode: "fax" }), ibad({ date: "2026-02-30" }), ibad({ date: "2026-12-14" }), ibad({ time: "25:00" }), ibad({ minutes: 7 }), ibad({ panel: [] }), ibad({ panel: [ARJUN, VIKRAM, ROHAN, ANANYA, KABIR, SNEHA] }), ibad({ panel: [DIVYA] })]) === j(["name", "mode", "date", "date", "time", "minutes", "panel", "panel", "panel"]) && /stage/.test((move(Y, A1, "screening"), ibad({ candidateId: Y }))));
const I1 = slot(Z, A1);
check("I2", "the interviewer sees the card and the resume of that candidate, and no contact details, notes, tags, applications or budget", (() => { const c = CN.candidateFor(ARJUN, Z); return c.relation === "interviewer" && c.name === "Zoya Qureshi" && CN.resumeFor(ARJUN, Z)?.data && !/zoya\.q|98765|NOTEWORD|remote|applications|portal/.test(j(c)) && RQ.requisitionFor(ARJUN, A1) === null; })());
check("I3", "and nobody else's", CN.candidateFor(ARJUN, Y) === null && CN.resumeFor(ARJUN, Y) === null && CN.candidatesFor(ARJUN).length === 1 && CN.candidateFor(ROHAN, Z) === null && IV.interviewsOf(ROHAN, Z).length === 0 && IV.myInterviews(ROHAN).length === 0);
const cal = (u, scope) => CAL.calendarItems(u, "2026-12-14", "2026-12-20", { layers: ["interview"], ...(scope ? { scope } : {}) });
check("I4", "on the calendar of the panel and of recruiters, with the name", [ARJUN, VIKRAM, PRIYA, AARAV].every((u) => cal(u).length === 1 && cal(u)[0].title === "Interview: Zoya Qureshi" && cal(u)[0].date === "2026-12-16") && cal(ARJUN)[0].detail.startsWith("10:00 to 11:00, video call"));
check("I5", "and of nobody else: not the hiring manager, not a teammate, in any scope", [SNEHA, ROHAN, KABIR, ANANYA].every((u) => CAL.calendarScopes(u).every((s) => cal(u, s.id).length === 0)) && !j(CAL.calendarItems(ROHAN, "2026-12-14", "2026-12-20")).includes("Zoya"));
check("I6", "the panel's bell says so; the one who scheduled it isn't told", NT.recNotices(ARJUN).some((n) => n.event === "interviews" && n.text === "You are interviewing Zoya Qureshi") && NT.recNotices(PRIYA).length === 0 && NT.recNotices(ROHAN).length === 0);
check("I7", "no scorecard before it starts, none from someone off the panel", no(IV.submitScorecard(ARJUN, I1, SCORE), "starts") && no(IV.submitScorecard(SNEHA, I1, SCORE), "aren't on"));
check("I8", "moving it needs a reason; someone taken off the panel is told and loses the candidate", no(IV.rescheduleInterview(PRIYA, I1, { time: "15:00" }, ""), "why") && no(IV.rescheduleInterview(SNEHA, I1, { time: "15:00" }, "Clash")) && IV.rescheduleInterview(PRIYA, I1, { time: "15:00", panel: [ARJUN, ROHAN] }, "Clash with a release").ok && NT.recNotices(VIKRAM).some((n) => /no longer/.test(n.text)) && CN.candidateFor(VIKRAM, Z) === null && cal(VIKRAM).length === 0 && NT.recNotices(ARJUN).some((n) => /moved/.test(n.text)));
must(IV.rescheduleInterview(PRIYA, I1, { time: "10:00", panel: [ARJUN, VIKRAM, SNEHA] }, "Back to the morning"), "re");
clock("2026-12-17");
check("I9", "once it has begun the scorecard is due, in the bell until it is in", j(IV.scorecardsDue(ARJUN).map((i) => i.id)) === j([I1]) && NT.recNotices(ARJUN).some((n) => n.event === "scorecards" && n.sticky) && !NT.markRecNoticeRead(ARJUN, `due:${I1}`));
check("I10", "every criterion needs 1 to 5, a recommendation and a comment", IV.submitScorecard(ARJUN, I1, { ...SCORE, ratings: { skills: 6 } }).field === "rating-skills" && IV.submitScorecard(ARJUN, I1, { ...SCORE, recommendation: "" }).field === "recommendation" && IV.submitScorecard(ARJUN, I1, { ...SCORE, comment: "" }).field === "comment" && !box("rec-scorecards"));
must(IV.submitScorecard(ARJUN, I1, SCORE), "score");
const seen = (u) => IV.scorecardsOf(u, I1);
check("I11", "BLIND: a panelist without their own scorecard in reads nobody's, only how many are in", seen(VIKRAM).blind && seen(VIKRAM).cards.length === 0 && seen(VIKRAM).submitted === 1 && !j(seen(VIKRAM)).includes("COMMENTWORD"));
check("I12", "BLIND holds for a hiring manager who is on the panel, and for a recruiter on one", seen(SNEHA).blind && seen(SNEHA).cards.length === 0 && (() => { must(IV.submitScorecard(SNEHA, I1, { ...SCORE, comment: "Managers view" }), "s"); return !seen(SNEHA).blind && seen(SNEHA).cards.length === 1; })());
check("I13", "a recruiter who isn't on the panel reads every submitted one", !seen(PRIYA).blind && seen(PRIYA).cards.length === 2 && seen(PRIYA).waiting.join() === "Vikram Singh" && seen(ROHAN) === null);
must(IV.submitScorecard(VIKRAM, I1, { ...SCORE, recommendation: "hold", comment: "Not sure yet" }), "v");
check("I14", "after their own is in, a panelist reads the others", !seen(VIKRAM).blind && seen(VIKRAM).cards.length === 2 && seen(VIKRAM).mine.recommendation === "hold");
const first = j(box("rec-scorecards").list.find((s) => s.panelistId === ARJUN).revisions[0]);
check("I15", "a submitted one is locked: no second one; a correction needs a reason", no(IV.submitScorecard(ARJUN, I1, SCORE), "already") && no(IV.reviseScorecard(ARJUN, I1, { ...SCORE, recommendation: "no-hire" }, ""), "why") && no(IV.reviseScorecard(PRIYA, I1, SCORE, "Better")));
must(IV.reviseScorecard(ARJUN, I1, { ...SCORE, recommendation: "strong-hire" }, "Misread a question"), "rev");
const after = box("rec-scorecards").list.find((s) => s.panelistId === ARJUN).revisions;
check("I16", "the correction is a new revision: the first one is still there, byte for byte, and both can be read", after.length === 2 && j(after[0]) === first && seen(PRIYA).cards.find((c) => c.panelistId === ARJUN).recommendation === "strong-hire" && seen(PRIYA).cards.find((c) => c.panelistId === ARJUN).history.length === 2);
check("I17", "the outcome: the hiring manager or a recruiter, with a reason; an interviewer neither records nor reads it", no(IV.recordOutcome(ARJUN, I1, "advance", "Good fit")) && no(IV.recordOutcome(KABIR, I1, "advance", "Good fit")) && no(IV.recordOutcome(SNEHA, I1, "advance", ""), "why") && IV.recordOutcome(SNEHA, I1, "advance", "Good fit OUTCOMEWORD").ok && IV.interviewsOf(PRIYA, Z)[0].outcome.decision === "advance" && !j(IV.interviewsOf(ARJUN, Z)).includes("OUTCOMEWORD"));
check("I18", "after a scorecard it can't be moved or cancelled", no(IV.cancelInterview(PRIYA, I1, "Too late"), "already") && no(IV.rescheduleInterview(PRIYA, I1, { time: "18:00" }, "Too late")));
const I2 = slot(Z, A1, { name: "Final round", date: "2026-12-18", panel: [ROHAN] });
check("I19", "a cancelled one leaves the calendar and takes the candidate away; the panel is told", CN.candidateFor(ROHAN, Z) && IV.cancelInterview(PRIYA, I2, "They withdrew").ok && cal(ROHAN).length === 0 && CN.candidateFor(ROHAN, Z) === null && NT.recNotices(ROHAN).some((n) => /cancelled/.test(n.text)) && (() => { const n = NT.recNotices(ROHAN)[0]; NT.markRecNoticeRead(ROHAN, n.key); return NT.recNotices(ROHAN).length === 0; })());

// ---------- O ----------
section("O  offers and joiner drafts");
check("O1", "an offer needs the offer stage", no(OF.prepareOffer(PRIYA, Z, A1, OFFER), "offer stage") && (move(Z, A1, "offer"), no(OF.prepareOffer(SNEHA, Z, A1, OFFER), "recruiters")));
const obad = (f) => OF.prepareOffer(PRIYA, Z, A1, { ...OFFER, ...f }).field;
check("O2", "each field is checked", j([obad({ designation: "" }), obad({ department: "" }), obad({ officeId: "" }), obad({ joiningDate: "2026-12-01" }), obad({ ctc: "" }), obad({ ctc: 10.5 }), obad({ templateId: "LT-2" })]) === j(["designation", "department", "officeId", "joiningDate", "ctc", "ctc", "templateId"]) && !box("rec-offers"));
const O1 = must(OF.prepareOffer(PRIYA, Z, A1, OFFER), "offer").id;
check("O3", "the pay is in its own key: the offer's record and every normal read of it have none", box(`rec-offer-comp:${O1}`).ctc === 1444000 && !/1444000|PAYNOTE|ctc/i.test(j(box("rec-offers"))) && [PRIYA, KABIR, SNEHA].every((u) => !/1444000|PAYNOTE/.test(j(OF.offerFor(u, O1)) + j(OF.offersFor(u)))));
check("O4", "pay: recruiters and Finance; never the hiring manager, an interviewer or a colleague", OF.offerPay(PRIYA, O1).ctc === 1444000 && OF.offerPay(KABIR, O1).ctc === 1444000 && [SNEHA, ARJUN, ROHAN, VIKRAM].every((u) => OF.offerPay(u, O1) === null) && !OF.offerFor(SNEHA, O1).seesPay);
check("O5", "the hiring manager reads the role and the date; a colleague and an interviewer nothing", OF.offerFor(SNEHA, O1).joiningDate === "2027-01-15" && [ARJUN, ROHAN].every((u) => OF.offerFor(u, O1) === null && OF.offersFor(u).length === 0));
check("O6", "Finance reads the candidate's number, not the name", OF.offerFor(KABIR, O1).candidate === `Candidate ${Z}` && !j(OF.offerFor(KABIR, O1)).includes("Zoya") && CN.candidateFor(KABIR, Z) === null);
check("O7", "HR first, and not whoever prepared it; Finance can't go before HR", no(OF.decideOffer(O1, PRIYA, "approve")) && no(OF.decideOffer(O1, KABIR, "approve")) && OF.offersWaitingFor(AARAV).length === 1 && OF.offersWaitingFor(PRIYA).length === 0 && OF.offersWaitingFor(KABIR).length === 0 && OF.decideOffer(O1, AARAV, "approve").ok);
check("O8", "then Finance; only then is it ready, and it can't be sent or its letter issued before", OF.offerFor(PRIYA, O1).status === "waiting-finance" && no(OF.sendOffer(PRIYA, O1)) && no(OF.issueOffer(PRIYA, O1)) && no(OF.decideOffer(O1, PRIYA, "approve")) && OF.decideOffer(O1, KABIR, "approve").ok && OF.offerFor(PRIYA, O1).status === "ready");
const letter = must(OF.issueOffer(PRIYA, O1), "letter"), L = box("letters-issued").list[0];
check("O9", "the letter is issued through the letters store, for the candidate, filled in, without pay", L.userId === null && L.candidateId === Z && L.personName === "Zoya Qureshi" && /Dear Zoya Qureshi/.test(L.text) && /15 January 2027/.test(L.text) && !/1444000|14,44|\{\{/.test(L.text) && OF.offerFor(PRIYA, O1).letterId === L.id && no(OF.issueOffer(PRIYA, O1), "already"), j(letter));
check("O10", "someone in an offer in progress can't be moved", no(CN.moveStage(PRIYA, Z, A1, "rejected", { reason: "Other", note: "because" }), "offer in progress"));
check("O11", "answered only once sent; declining needs a reason", no(OF.answerOffer(PRIYA, O1, "accepted")) && OF.sendOffer(PRIYA, O1).ok && no(OF.answerOffer(SNEHA, O1, "accepted")) && no(OF.answerOffer(PRIYA, O1, "declined"), "why"));
const usersBefore = mem.get("officeos:users"), seedBefore = j(U);
const acc = OF.answerOffer(PRIYA, O1, "accepted");
check("O12", "accepted: a joiner draft is made, and no account, employee ID or person", acc.ok && acc.joiner === "JD-1" && mem.get("officeos:users") === usersBefore && j(U) === seedBefore && !S.getAllUsers().some((u) => u.name === "Zoya Qureshi") && !box("onboarding-plans"));
const J = OF.joinerDrafts(PRIYA)[0];
check("O13", "the draft has what HR needs, and no pay", J.name === "Zoya Qureshi" && J.designation === "Software Engineer" && J.joiningDate === "2027-01-15" && J.hiringManagerId === SNEHA && J.candidateId === Z && J.offerId === O1 && J.state === "waiting" && !/1444000/.test(j(J)));
check("O14", "only HR and the Admin read it", [SNEHA, KABIR, ARJUN, ROHAN].every((u) => OF.joinerDrafts(u) === null && OF.joinerPrefill(u, "JD-1") === null) && OF.joinerPrefill(AARAV, "JD-1").name === "Zoya Qureshi");
check("O15", "now they can be marked as hired, and the opening reads filled", CN.moveStage(PRIYA, Z, A1, "hired").ok && RQ.requisitionFor(SNEHA, A1).state === "filled" && RQ.openOpenings(ROHAN).every((o) => o.id !== A1) && no(CN.moveStage(PRIYA, Z, A1, "rejected", { reason: "No answer" }), "hired"));
const made = must(S.addUser(PRIYA, { name: "Zoya Qureshi", email: "zoya.qureshi@northwind.com", department: "ENG", designation: "Software Engineer", role: "emp", status: "active", reportingManagerId: SNEHA, dateOfJoining: "15 Jan 2027" }), "user");
const NEW = made.id ?? made.user?.id ?? S.getAllUsers().find((u) => u.email === "zoya.qureshi@northwind.com").id;
check("O16", "after HR has made the employee the draft points at them, once", no(OF.linkJoiner(SNEHA, "JD-1", NEW)) && OF.linkJoiner(PRIYA, "JD-1", NEW).ok && OF.joinerDrafts(PRIYA)[0].state === "created" && OF.joinerPrefill(PRIYA, "JD-1") === null && no(OF.linkJoiner(PRIYA, "JD-1", ROHAN)));
const B1 = open(SNEHA, { headcount: 2 }), W = add(B1, { name: "Wafa Noor", email: "wafa@mail.test" });
move(W, B1, "offer");
const O2 = offerReady(W, B1); must(OF.sendOffer(PRIYA, O2), "send"); must(OF.answerOffer(PRIYA, O2, "accepted"), "acc");
check("O17", "someone who withdraws after accepting: the unused draft is cancelled", no(CN.moveStage(PRIYA, W, B1, "rejected", { reason: "No answer" })) && CN.moveStage(PRIYA, W, B1, "withdrawn").ok && OF.joinerDrafts(PRIYA).find((d) => d.candidateId === W).state === "cancelled");
const V = add(B1, { name: "Veer Jain", email: "veer@mail.test" }); move(V, B1, "offer");
const O3 = offerReady(V, B1); must(OF.sendOffer(PRIYA, O3), "send");
check("O18", "declined with a reason: the hiring manager sees that, not why; a new offer can follow", OF.answerOffer(PRIYA, O3, "declined", "Took another job WHYWORD").ok && OF.offerFor(SNEHA, O3).status === "declined" && !j(OF.offerFor(SNEHA, O3)).includes("WHYWORD") && OF.prepareOffer(PRIYA, V, B1, OFFER).ok);
check("O19", "the one who prepared it hears about Finance's answer", NT.recNotices(PRIYA).some((n) => n.event === "rec-decisions" && n.text.startsWith("Offer approved")) && NT.recNotices(SNEHA).some((n) => n.text.startsWith("Opening approved")));

// ---------- F ----------
section("F  referrals");
fresh();
const E1 = open(), FR = { name: "Farhan Ali", email: "farhan@mail.test", phone: "", relationship: "We worked together RELWORD" };
check("F1", "an open opening, a name, a way to reach them and how you know them", no(RF.refer(ROHAN, "RQ-77", FR)) && RF.refer(ROHAN, E1, { ...FR, email: "" }).field === "email" && RF.refer(ROHAN, E1, { ...FR, relationship: "" }).field === "relationship" && no(RF.refer(ROHAN, E1, { ...FR, email: S.getUser(ROHAN).email }), "yourself") && no(RF.refer(DIVYA, E1, FR)));
must(RF.refer(ROHAN, E1, FR, pdf()), "refer");
const fc = box("rec-referrals").list[0].candidateId;
check("F2", "it makes a candidate with the source Referral and who referred them", CN.candidateFor(PRIYA, fc).source === "referral" && CN.candidateFor(PRIYA, fc).referredBy === ROHAN && CN.candidateFor(PRIYA, fc).applications[0].stage === "applied");
check("F3", "the referrer reads the name they typed, the opening and one word: nothing else, and no candidate", j(Object.keys(RF.myReferrals(ROHAN)[0])) === j(["id", "name", "opening", "on", "status"]) && RF.myReferrals(ROHAN)[0].status === "applied" && CN.candidateFor(ROHAN, fc) === null && RF.myReferrals(ARJUN).length === 0 && RF.referralsFor(ROHAN) === null);
check("F4", "the same person twice: refused to the same referrer; someone already on file isn't given away", no(RF.refer(ROHAN, E1, FR), "already referred") && (() => { const r = RF.refer(ARJUN, E1, { ...FR, name: "F Ali" }); return r.ok && !("duplicates" in r); })());
move(fc, E1, "screening", "interview");
check("F5", "who referred them can't be on the panel", no(IV.scheduleInterview(PRIYA, { candidateId: fc, requisitionId: E1, ...SLOT, panel: [ROHAN, ARJUN] }), "referred") && !IV.panelChoices(fc).some((u) => u.id === ROHAN));
const fi = slot(fc, E1, { panel: [ARJUN] }); clock("2026-12-17"); must(IV.submitScorecard(ARJUN, fi, SCORE), "s");
check("F6", "in process: no stage, score, note or reason in what the referrer reads", RF.myReferrals(ROHAN)[0].status === "in-process" && !/interview|COMMENT|stage|score|RQ-|CN-/i.test(j(RF.myReferrals(ROHAN))) && IV.scorecardsOf(ROHAN, fi) === null);
must(ST.saveRecSettings(PRIYA, { referralBonus: { Mid: 25000 } }), "bonus");
check("F7", "no bonus before they are hired", RF.referralsFor(PRIYA).find((f) => f.candidateId === fc).bonus.state === "none");
move(fc, E1, "offer"); const fo = offerReady(fc, E1); must(OF.sendOffer(PRIYA, fo), "send"); const fj = OF.answerOffer(PRIYA, fo, "accepted").joiner; move(fc, E1, "hired");
check("F8", "hired: the referrer reads Hired and nothing of the offer; the bonus waits for the joining date", RF.myReferrals(ROHAN)[0].status === "hired" && !/OFR|25000|2027/.test(j(RF.myReferrals(ROHAN))) && RF.referralsFor(PRIYA).find((f) => f.candidateId === fc).bonus.state === "waiting");
must(S.addUser(PRIYA, { name: "Farhan Ali", email: "farhan.ali@northwind.com", department: "ENG", designation: "Software Engineer", role: "emp", status: "active", reportingManagerId: SNEHA, dateOfJoining: "15 Jan 2027" }), "user");
const FN = S.getAllUsers().find((u) => u.email === "farhan.ali@northwind.com").id; must(OF.linkJoiner(PRIYA, fj, FN), "link");
const bonus = () => RF.referralsFor(PRIYA).find((f) => f.candidateId === fc).bonus;
clock("2027-04-14"); const b89 = bonus(); clock("2027-04-15"); const b90 = bonus();
check("F9", "due 90 days after the joining date, not a day before", b89.state === "waiting" && b89.dueOn === "2027-04-15" && b90.state === "due" && b90.amount === 25000, j([b89, b90]));
patchUser(FN, { status: "inactive", dateOfLeaving: "2027-03-01" });
check("F10", "someone who left before then: not payable", bonus().state === "lost");
patchUser(FN, { status: "inactive", dateOfLeaving: "2027-05-01" }); clock("2027-05-02");
check("F11", "someone who left after it was due: still due", bonus().state === "due");
check("F12", "rejected reads Not moving forward, without why", (() => { clock("2026-12-17"); const r2 = open(), f = must(RF.refer(VIKRAM, r2, { ...FR, name: "Gia Roy", email: "gia@mail.test" }), "r"); const cid = box("rec-referrals").list.at(-1).candidateId; must(CN.moveStage(PRIYA, cid, r2, "rejected", { reason: "Other", note: "SECRETWHY" }), "rej"); return f && RF.myReferrals(VIKRAM)[0].status === "ended" && !j(RF.myReferrals(VIKRAM)).includes("SECRETWHY"); })());

// ---------- G ----------
section("G  everywhere else");
fresh();
const G1 = open(), G2 = open(KABIR, { department: "FIN", designation: "Accountant", headcount: 2 });
const GC = add(G1, { name: "Zoya Qureshi" }), GD = add(G2, { name: "Ishaan Bose", email: "ishaan@mail.test", source: "agency" });
move(GC, G1, "interview"); slot(GC, G1, { panel: [ARJUN] }); move(GC, G1, "offer");
clock("2026-12-19");
const go = offerReady(GC, G1); must(OF.issueOffer(PRIYA, go), "l"); must(OF.sendOffer(PRIYA, go), "s"); must(OF.answerOffer(PRIYA, go, "accepted"), "a");
check("G1", "search: recruiters, the hiring manager and the interviewer find them; a colleague and another manager don't", [PRIYA, AARAV, SNEHA, ARJUN].every((u) => SE.searchCandidateRows(u, "zoya").length === 1) && [ROHAN, KABIR, VIKRAM].every((u) => SE.searchCandidateRows(u, "zoya").length === 0) && SE.searchCandidateRows(ARJUN, "zoya.q@mail").length === 0);
check("G2", "no other search group, the directory or the org chart has them", [ROHAN, ARJUN, SNEHA, KABIR, PRIYA].every((u) => SE.searchPeople(u, "zoya").length === 0 && SE.searchEmployees(u, "zoya").length === 0 && SE.myMore(u, "zoya").length === 0 && !j(DIR.directoryRows(u, {})).includes("Zoya")) && !j(Object.values(ORG).filter((f) => typeof f === "function" && f.length <= 1).map((f) => { try { return f(PRIYA); } catch { return null; } })).includes("Zoya"));
patchUser(ROHAN, { permissionOverrides: { grant: ["letters:issue", "users:view"], deny: [] } });
check("G3", "the letter of a candidate is for recruiters only, even from someone who may issue letters", LT.issuedLetters(PRIYA).length === 1 && SE.searchLetters(PRIYA, "zoya").length === 1 && (LT.issuedLetters(ROHAN) ?? []).length === 0 && SE.searchLetters(ROHAN, "zoya").length === 0 && no(LT.voidLetter(KABIR, LT.allLetters()[0].id, "Just because")) && LT.lettersFor(PRIYA, PRIYA).length === 0);
const REPORTS = ["hiring-funnel", "time-to-hire", "source-quality", "offer-acceptance", "open-positions"];
const run = (u, id, f = {}) => RE.runReport(u, id, f);
check("G4", "five reports for recruiters, with everything; a hiring manager only their own openings", REPORTS.every((id) => run(PRIYA, id).ok && run(PRIYA, id).scope === "everyone") && run(SNEHA, "hiring-funnel").scope === "your openings" && j(run(SNEHA, "hiring-funnel").rows.map((r) => r.opening)) === j([G1]) && j(run(KABIR, "hiring-funnel").rows.map((r) => r.opening)) === j([G2]) && REPORTS.every((id) => no(run(ROHAN, id)) && no(run(ARJUN, id))));
check("G5", "counts only: no name, number, e-mail, pay or budget in any of them", REPORTS.every((id) => [PRIYA, SNEHA, KABIR].every((u) => !/Zoya|Ishaan|CN-|mail\.test|1444000|1777000|1111000/.test(j(run(u, id))))));
check("G6", "the numbers: funnel, 4 days to hire, sources, acceptance, open positions", run(PRIYA, "hiring-funnel").rows.find((r) => r.opening === G1).offer === 1 && run(PRIYA, "time-to-hire").rows[0].days === 4 && run(PRIYA, "source-quality").rows.length === 2 && j(run(PRIYA, "offer-acceptance").rows) === j([{ department: "Engineering", sent: 1, accepted: 1, declined: 0, expired: 0, waiting: 0 }]) && run(PRIYA, "open-positions").rows.find((r) => r.opening === G2).ageDays === 4 && run(PRIYA, "open-positions", { department: "FIN" }).rows.length === 1, j(run(PRIYA, "offer-acceptance").rows) + j(run(PRIYA, "time-to-hire").rows));
check("G7", "the letters report names a candidate by number", run(PRIYA, "letters-issued", { from: "2026-12-01", to: "2026-12-31" }).rows[0].person === `Candidate ${GC}`);
const rows = AU.allEvents().filter((e) => /^(rec-|letter-)/.test(e.kind));
check("G8", "audit rows carry ids and states only", rows.length > 20 && !/Zoya|Ishaan|mail\.test|1444000|PAYNOTE|COMMENT|NOTEWORD|1777000/.test(j(rows)));
check("G9", "an inactive person sees nothing", (patchUser(ARJUN, { status: "inactive" }), CN.candidatesFor(ARJUN).length === 0 && IV.myInterviews(ARJUN).length === 0 && NT.recNotices(ARJUN).length === 0 && RF.myReferrals(ARJUN).length === 0));

// ---------- R ----------
section("R  reads write nothing");
const still = snapshot();
for (const u of [AARAV, PRIYA, KABIR, SNEHA, ROHAN, VIKRAM]) {
  RQ.requisitionsFor(u); RQ.myRequisitions(u); RQ.requisitionFor(u, G1); RQ.requisitionsWaitingFor(u); RQ.openOpenings(u); RQ.leaverChoices(u); CN.candidatesFor(u); CN.candidateFor(u, GC); CN.resumeFor(u, GC); IV.interviewsOf(u, GC); IV.myInterviews(u); IV.interviewsFor(u); IV.calendarInterviews(u, "2026-12-01", "2026-12-31");
  OF.offersFor(u); OF.offerPay(u, go); OF.offersWaitingFor(u); OF.joinerDrafts(u); RF.myReferrals(u); RF.referralsFor(u); NT.recNotices(u); RR.openingScope(u); ST.recSettings(); for (const id of REPORTS) RE.runReport(u, id);
}
check("R1", "every read leaves storage as it was", snapshot() === still);

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);