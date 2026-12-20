// usage: node hd1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// HD1: the HR helpdesk, the knowledge base and light learning (docs/helpdesk-learning.md).
//   P  the three new permissions (166 in 63 modules) and who holds them; the audit kinds and their words
//   T  tickets: raising, who sees what, notes, assigning, resolving, closing, reopening, withdrawing, rating, due and overdue
//   G  grievances and anonymous tickets: nowhere without the permission, no name anywhere for somebody else
//   N  the bell and the inbox: one line a ticket
//   K  the knowledge base: published only, suggestions, a deflection once
//   L  courses, assignments, completion with a certificate, the training record, team view, renewal, the report
//   W  reads write nothing; no stored person is rewritten
// The clock is a fixed instant (18:00 UTC on a given December 2026 day), the same date in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const at = (y, m, d) => { NOW = RealDate.UTC(y, m - 1, d, 18, 0); };
at(2026, 12, 11);
const TODAY = "2026-12-11";

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const HD = await import("./js/data/helpdesk.js");
const KB = await import("./js/data/knowledge.js");
const LN = await import("./js/data/learning.js");
const RM = await import("./js/data/reminders.js");
const RP = await import("./js/data/reports.js");
const SD = await import("./js/data/search-data.js");
const HO = await import("./js/data/holidays.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const j = (v) => JSON.stringify(v);
const snapshot = () => j([...mem.entries()].sort());

const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105", DIVYA = "EMP-1061";
const usersAtStart = j(S.getAllUsers());
const pdf = (n = 40) => ({ name: "note.pdf", bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, ...new Array(n).fill(32)]) });

// ---------- P ----------
const perms = PM.ALL_PERMISSIONS, mods = Object.keys(PM.PERMISSIONS);
check("P1", "173 permissions in 67 modules", perms.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */ && mods.length === 67, `${perms.length}/${mods.length}`);
const R = RO.ROLES;
check("P2", "HR holds all three; the Admin manage and learning but not grievances; nobody else any",
  ["helpdesk:manage", "helpdesk:grievances", "learning:manage"].every((p) => R.hr.permissions.includes(p)) && R.admin.permissions.includes("helpdesk:manage") && R.admin.permissions.includes("learning:manage") && !R.admin.permissions.includes("helpdesk:grievances")
  && [R.fin, R.emp, R.it].every((r) => !r.permissions.some((p) => /^(helpdesk|learning):/.test(p))));
check("P3", "Admin 168, HR 102, Finance 76, Employee 43, IT 58", j([R.admin, R.hr, R.fin, R.emp, R.it].map((r) => r.permissions.length)) === j([168 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ /* PM1 (behaviour: performance:manage) */, 102, 76, 43, 58]), j([R.admin, R.hr, R.fin, R.emp, R.it].map((r) => r.permissions.length)));
check("P4", "not overridable", !RO.OVERRIDABLE.some((p) => /^(helpdesk|learning):/.test(p)));
const kinds = ["helpdesk-ticket-raised", "helpdesk-reply", "helpdesk-note", "helpdesk-assigned", "helpdesk-status-changed", "helpdesk-changed", "helpdesk-resolved", "helpdesk-reopened", "helpdesk-withdrawn", "helpdesk-rated", "helpdesk-settings-changed", "kb-article-saved", "course-saved", "course-assigned", "course-assignment-cancelled", "training-started", "training-submitted", "training-completed"];
check("P5", "every new audit kind has words", kinds.every((k) => AU.AUDIT_KINDS.includes(k) && Boolean(AU.AUDIT_LABEL[k])));

// ---------- T: tickets ----------
const bad = HD.createTicket(ROHAN, { category: "Nope", subject: "Payslip missing", description: "I cannot find it" });
check("T1", "a category is needed, and a subject and description", !bad.ok && !HD.createTicket(ROHAN, { category: "Other", subject: "ab", description: "long enough" }).ok && !HD.createTicket(ROHAN, { category: "Other", subject: "A subject", description: "" }).ok);
const big = HD.createTicket(ROHAN, { category: "Other", subject: "Big file", description: "over the limit" }, pdf(1024 * 1024));
check("T2", "an attachment over 1 MB is refused", !big.ok && /limit/.test(big.error), j(big));
const t1 = HD.createTicket(ROHAN, { category: "Payslip and pay", subject: "November payslip is wrong", description: "The HRA looks low.", priority: "urgent" }, pdf());
check("T3", "raised: HD-1, open, with its attachment", t1.ok && t1.id === "HD-1" && HD.getTicket(ROHAN, "HD-1").status === "open" && HD.getTicket(ROHAN, "HD-1").attachment.name === "note.pdf");
check("T4", "another employee can't see it (nor their manager, nor Finance)", HD.getTicket(ARJUN, "HD-1") === null && HD.getTicket(SNEHA, "HD-1") === null && HD.getTicket(KABIR, "HD-1") === null && HD.ticketsFor(ARJUN).length === 0 && !HD.ticketFile(ARJUN, "HD-1").ok && HD.queueTickets(ARJUN) === null);
check("T5", "nor comment on, assign or resolve it", !HD.addComment(ARJUN, "HD-1", "hello").ok && !HD.assignTicket(ARJUN, "HD-1", PRIYA).ok && !HD.resolveTicket(ARJUN, "HD-1", "done now").ok);
check("T6", "HR's queue has it, and the requester's name", HD.queueTickets(PRIYA).some((t) => t.id === "HD-1" && t.requesterName === "Rohan Gupta"));
check("T7", "the due day is 2 working days after it was raised", HD.getTicket(PRIYA, "HD-1").dueOn === HD.dueDayFor(TODAY, 2) && HD.dueDayFor(TODAY, 2) > HO.addDays(TODAY, 1), HD.getTicket(PRIYA, "HD-1").dueOn);
const due = HD.getTicket(PRIYA, "HD-1").dueOn;
check("T8", "not overdue today or on the due day; overdue the day after", !HD.getTicket(PRIYA, "HD-1", due).overdue && !HD.getTicket(PRIYA, "HD-1").overdue && HD.getTicket(PRIYA, "HD-1", HO.addDays(due, 1)).overdue);
check("T9", "HR assigns it (in progress) and the requester can't be the assignee", !HD.assignTicket(PRIYA, "HD-1", ROHAN).ok && HD.assignTicket(PRIYA, "HD-1", PRIYA).ok && HD.getTicket(PRIYA, "HD-1").status === "in-progress");
check("T10", "a resolution is required", !HD.resolveTicket(PRIYA, "HD-1", "").ok && HD.getTicket(PRIYA, "HD-1").status === "in-progress");
check("T11", "an internal note: HR reads it, the requester never does", HD.addNote(PRIYA, "HD-1", "Check the payroll run first").ok && HD.getTicket(PRIYA, "HD-1").notes.length === 1 && HD.getTicket(ROHAN, "HD-1").notes === undefined && !j(HD.getTicket(ROHAN, "HD-1")).includes("payroll run first") && !HD.addNote(ROHAN, "HD-1", "no").ok);
check("T12", "a reply that waits for the requester, and their answer takes it back", HD.addComment(PRIYA, "HD-1", "Which month?", { waitForRequester: true }).ok && HD.getTicket(ROHAN, "HD-1").status === "waiting" && HD.addComment(ROHAN, "HD-1", "November").ok && HD.getTicket(ROHAN, "HD-1").status === "in-progress");
check("T13", "resolved, with the text", HD.resolveTicket(PRIYA, "HD-1", "Fixed in December's run").ok && HD.getTicket(ROHAN, "HD-1").status === "resolved" && HD.getTicket(ROHAN, "HD-1").resolution === "Fixed in December's run");
check("T14", "the requester rates once; HR sees the average", HD.rateTicket(ROHAN, "HD-1", 4, "quick").ok && !HD.rateTicket(ROHAN, "HD-1", 5).ok && !HD.rateTicket(PRIYA, "HD-1", 1).ok && HD.queueSummary(PRIYA).rating === 4);
check("T15", "reopened inside 7 days (the rating goes)", HD.reopenTicket(ROHAN, "HD-1", HO.addDays(TODAY, 7)).ok && HD.getTicket(ROHAN, "HD-1").status === "in-progress" && HD.getTicket(ROHAN, "HD-1").rating === null);
HD.resolveTicket(PRIYA, "HD-1", "Fixed again");
const late = HO.addDays(TODAY, 8);
check("T16", "after 7 days it reads closed, and can't be reopened or changed", HD.getTicket(ROHAN, "HD-1", HO.addDays(TODAY, 7)).status === "resolved" && HD.getTicket(ROHAN, "HD-1", late).status === "closed" && !HD.reopenTicket(ROHAN, "HD-1", late).ok && !HD.resolveTicket(PRIYA, "HD-1", "again", late).ok);
const t2 = HD.createTicket(ROHAN, { category: "Other", subject: "A second one", description: "please look" });
check("T17", "withdrawn while open, by the requester only", !HD.withdrawTicket(PRIYA, t2.id).ok && HD.withdrawTicket(ROHAN, t2.id).ok && !HD.addComment(ROHAN, t2.id, "again").ok);
check("T18", "HR can't work a ticket of their own", (() => { const own = HD.createTicket(PRIYA, { category: "Other", subject: "My own thing", description: "please" }); return !HD.assignTicket(PRIYA, own.id, PRIYA).ok && !HD.resolveTicket(PRIYA, own.id, "done").ok && !HD.queueTickets(PRIYA).some((t) => t.id === own.id); })());
check("T19", "due days are HR's; a new ticket takes them, an old one keeps its own", (() => { if (HD.setDueDays(ARJUN, { Other: 1 }).ok) return false; if (!HD.setDueDays(PRIYA, { Other: 5 }).ok) return false; const n = HD.createTicket(ROHAN, { category: "Other", subject: "Third one", description: "details here" }); return HD.getTicket(ROHAN, n.id).dueOn === HD.dueDayFor(TODAY, 5) && HD.getTicket(ROHAN, t2.id).dueOn === HD.dueDayFor(TODAY, 3); })());
check("T20", "canned replies are HR's small list", !HD.saveCannedReply(ARJUN, { title: "Hello", text: "Hi there" }).ok && HD.saveCannedReply(PRIYA, { title: "Hello", text: "Hi there" }).ok && HD.helpdeskSettings().canned.length === 1 && HD.removeCannedReply(PRIYA, "CR-1").ok);

// ---------- G: grievances and anonymous ----------
const g = HD.createTicket(ARJUN, { category: "Grievance", subject: "Unfair allocation", description: "Weekend duty keeps coming to me.", anonymous: true });
check("G1", "a grievance: the raiser and HR see it", g.ok && HD.getTicket(ARJUN, g.id) && HD.getTicket(PRIYA, g.id));
check("G2", "the Admin (manage without grievances) sees nothing of it: not the ticket, the queue, the counts or the search",
  HD.getTicket(AARAV, g.id) === null && !HD.queueTickets(AARAV).some((t) => t.id === g.id) && HD.queueSummary(AARAV).open === HD.queueTickets(AARAV).filter((t) => !["resolved", "closed", "withdrawn"].includes(t.status)).length && HD.queueTickets(AARAV).every((t) => t.category !== "Grievance") && HD.queueTickets(PRIYA).some((t) => t.id === g.id)
  && HD.searchTickets(AARAV, "Unfair").queue.length === 0 && !HD.assignTicket(AARAV, g.id, AARAV).ok && SD.searchHelpdesk(AARAV, "Unfair").length === 0, j([HD.queueSummary(PRIYA), HD.queueSummary(AARAV)]));
check("G3", "a grievance can only be given to someone who may see it", HD.agentsFor("Grievance").map((a) => a.id).join() === PRIYA && HD.agentsFor("Other").some((a) => a.id === AARAV));
const inQueue = HD.queueTickets(PRIYA).find((t) => t.id === g.id);
check("G4", "anonymous: no name or id in the queue, the history, the comments or the audit trail",
  inQueue.requesterName === "Anonymous" && inQueue.userId === null && !j(inQueue).includes(ARJUN) && !j(inQueue).includes("Arjun") && !String(mem.get("officeos:audit-trail")).split("},{").filter((e) => e.includes("helpdesk")).join().includes(ARJUN), j(inQueue));
HD.addComment(ARJUN, g.id, "Any news?");
check("G5", "their comment is anonymous too, and HR can't find it by their name", HD.getTicket(PRIYA, g.id).comments.at(-1).byName === "Anonymous" && !j(HD.getTicket(PRIYA, g.id)).includes(ARJUN) && !HD.searchTickets(PRIYA, "Arjun").queue.some((t) => t.id === g.id));
check("G6", "the record keeps the requester, and they read their own name", String(mem.get("officeos:helpdesk-tickets")).includes(`"userId":"${ARJUN}"`) && HD.getTicket(ARJUN, g.id).userId === ARJUN);

// ---------- N: the bell and the inbox ----------
const n1 = HD.createTicket(ROHAN, { category: "Benefits", subject: "Health cover card", description: "Where is it?" });
HD.assignTicket(PRIYA, n1.id, PRIYA);
HD.addComment(ROHAN, n1.id, "Any update?");   // the assignee gets an unread line too: it must not show beside the waiting item
check("N1", "a ticket waiting on me is in the inbox list and not again in the bell lines",
  HD.ticketsWaitingFor(PRIYA).some((t) => t.id === n1.id) && !HD.helpdeskNoticesFor(PRIYA).some((n) => n.ticketId === n1.id));
HD.addComment(PRIYA, n1.id, "On its way");
HD.addComment(PRIYA, n1.id, "It was posted today");
check("N2", "two replies, one unread line for the requester", HD.helpdeskNoticesFor(ROHAN).filter((n) => n.ticketId === n1.id).length === 1);
check("N3", "read once it is opened", HD.markTicketRead(ROHAN, n1.id) && !HD.helpdeskNoticesFor(ROHAN).some((n) => n.ticketId === n1.id));
HD.resolveTicket(PRIYA, n1.id, "Delivered");
check("N4", "resolved tells the requester", HD.helpdeskNoticesFor(ROHAN).some((n) => n.ticketId === n1.id && n.kind === "resolved") && !HD.ticketsWaitingFor(PRIYA).some((t) => t.id === n1.id));

// ---------- K: the knowledge base ----------
check("K1", "only HR writes articles", !KB.saveArticle(ROHAN, { title: "Reading your payslip", category: "Payslip and pay", body: "Your payslip lists earnings and deductions.", status: "published" }).ok);
const a1 = KB.saveArticle(PRIYA, { title: "Reading your payslip", category: "Payslip and pay", body: "Your payslip lists earnings and deductions.", tags: "salary, hra", status: "published" });
const a2 = KB.saveArticle(PRIYA, { title: "Secret draft about payslip", category: "Payslip and pay", body: "Not ready for anyone yet.", status: "draft" });
check("K2", "everyone reads the published one; the draft is HR's only", a1.ok && a2.ok && KB.publishedArticles().map((a) => a.id).join() === a1.id && KB.allArticles(PRIYA).length === 2 && KB.allArticles(ROHAN) === null);
check("K3", "suggestions: published only, up to three, for shared words", KB.suggestArticles("My payslip looks wrong").map((a) => a.id).join() === a1.id && KB.suggestArticles("zebra").length === 0 && KB.suggestArticles("my the and").length === 0);
check("K4", "no HTML in an article", !KB.saveArticle(PRIYA, { title: "Bad one here", category: "Other", body: "Hello <script>alert(1)</script> world", status: "published" }).ok);
KB.recordDeflection(ROHAN, a1.id, "My payslip looks wrong");
KB.recordDeflection(ROHAN, a1.id, "my payslip LOOKS wrong");
check("K5", "solved is counted once for a person and a subject", KB.deflectionCount(PRIYA) === 1 && KB.deflectionCount(ROHAN) === null);
check("K6", "another person counts again; a draft can't be solved by", KB.recordDeflection(ARJUN, a1.id, "My payslip looks wrong").ok && KB.deflectionCount(PRIYA) === 2 && !KB.recordDeflection(ARJUN, a2.id, "x").ok);

// ---------- L: learning ----------
check("L1", "only HR makes courses", !LN.saveCourse(ROHAN, { title: "Fire safety", category: "Safety", kind: "classroom", hours: 2 }).ok);
const c1 = LN.saveCourse(PRIYA, { title: "Fire safety", category: "Safety", kind: "classroom", hours: 2, certificate: true, validMonths: 12 });
const c2 = LN.saveCourse(PRIYA, { title: "Git basics", category: "Skills", kind: "self", hours: 3, link: "https://example.com/git" });
check("L2", "two courses; a bad link is refused", c1.ok && c2.ok && !LN.saveCourse(PRIYA, { title: "Bad link", category: "Other", kind: "self", hours: 1, link: "javascript:alert(1)" }).ok);
const as = LN.assignCourse(PRIYA, { courseId: c1.id, target: "ENG", dueOn: "2026-12-31", mandatory: true });
check("L3", "assigned to Engineering: Rohan has it, Ananya (Sales) doesn't", as.ok && LN.myLearning(ROHAN).some((i) => i.courseId === c1.id && i.mandatory) && !LN.myLearning(ANANYA).some((i) => i.courseId === c1.id));
check("L4", "not twice; not by an employee", !LN.assignCourse(PRIYA, { courseId: c1.id, target: "ENG", dueOn: "2026-12-31" }).ok && !LN.assignCourse(ROHAN, { courseId: c2.id, target: "everyone", dueOn: "2026-12-31" }).ok);
check("L5", "overdue after the due day, not on it", !LN.myLearning(ROHAN, "2026-12-31").find((i) => i.courseId === c1.id).overdue && LN.myLearning(ROHAN, "2027-01-01").find((i) => i.courseId === c1.id).overdue);
check("L6", "a certificate course can't be sent or marked done without one", LN.enrol(ROHAN, c1.id).ok && !LN.submitCompletion(ROHAN, c1.id).ok && !LN.markDone(PRIYA, ARJUN, c1.id, TODAY).ok && LN.myLearning(ARJUN).find((i) => i.courseId === c1.id).state === "assigned");
check("L7", "a certificate over 1 MB is refused", !LN.submitCompletion(ROHAN, c1.id, pdf(1024 * 1024)).ok);
const sub = LN.submitCompletion(ROHAN, c1.id, pdf());
check("L8", "sent, waiting for HR", sub.ok && LN.myLearning(ROHAN).find((i) => i.courseId === c1.id).state === "submitted" && LN.waitingConfirmation(PRIYA).some((w) => w.id === sub.id) && LN.waitingConfirmation(ROHAN) === null);
check("L9", "HR confirms: done and valid for 12 months", !LN.confirmCompletion(ROHAN, sub.id).ok && LN.confirmCompletion(PRIYA, sub.id).ok && LN.trainingRecords(ROHAN, ROHAN)[0].validUntil === "2027-12-11");
check("L10", "nobody records their own course", !LN.markDone(PRIYA, PRIYA, c2.id, TODAY).ok);
check("L11", "a manager sees their team's mandatory training only; no other manager's, no other course", LN.teamTraining(SNEHA).some((i) => i.userId === ROHAN) && LN.teamTraining(SNEHA).every((i) => i.mandatory) && !LN.teamTraining(SNEHA).some((i) => i.userId === ANANYA) && LN.teamTraining(ROHAN).length === 0, j(LN.teamTraining(SNEHA).map((i) => i.userId)));
check("L12", "the training record and certificate: self, HR, the manager (no file for them); not a colleague", LN.trainingRecords(SNEHA, ROHAN)[0].certificate === null && LN.trainingRecords(ARJUN, ROHAN) === null && LN.certificateFile(ROHAN, sub.id).ok && LN.certificateFile(PRIYA, sub.id).ok && !LN.certificateFile(SNEHA, sub.id).ok);
check("L13", "no renewal reminder yet", !RM.remindersFor(ROHAN, TODAY).some((r) => r.rule === "trainingRenewal"));
const before = "2027-11-15";
const rem = RM.remindersFor(ROHAN, before).filter((r) => r.rule === "trainingRenewal");
check("L14", "30 days before it lapses: the person and HR are reminded, nobody else", rem.length === 1 && /Fire safety/.test(rem[0].text) && RM.remindersFor(PRIYA, before).some((r) => r.rule === "trainingRenewal" && r.userId === ROHAN) && !RM.remindersFor(SNEHA, before).some((r) => r.rule === "trainingRenewal"), j(rem));
check("L15", "dismissed like any reminder", RM.dismissReminder(ROHAN, rem[0].key).ok && !RM.remindersFor(ROHAN, before).some((r) => r.rule === "trainingRenewal"));
check("L16", "once it lapses it reads lapsed and can be done again", LN.myLearning(ROHAN, "2028-01-01").find((i) => i.courseId === c1.id).state === "lapsed" && LN.enrol(ROHAN, c1.id, "2028-01-01").ok);
check("L17", "a course with no validity never reminds", LN.markDone(PRIYA, ARJUN, c2.id, TODAY).ok && !RM.remindersFor(ARJUN, "2027-11-15").some((r) => r.rule === "trainingRenewal"));
const rep = RP.runReport(PRIYA, "training-status");
check("L18", "the training report: HR everyone, a manager their team", rep.ok && rep.scope === "everyone" && rep.rows.some((r) => r.course === "Fire safety" && r.assigned > 1) && RP.runReport(SNEHA, "training-status").scope === "your team" && !RP.runReport(ARJUN, "training-status").ok, j(rep.rows));
const hs = RP.runReport(PRIYA, "helpdesk-summary");
check("L19", "the helpdesk summary: HR only; the grievance row only with the permission", hs.ok && hs.rows.some((r) => r.category === "Grievance") && !RP.runReport(AARAV, "helpdesk-summary").rows.some((r) => r.category === "Grievance") && !RP.runReport(ROHAN, "helpdesk-summary").ok, j(hs.rows));
check("L20", "an assignment can be cancelled by HR", LN.cancelAssignment(PRIYA, as.id).ok && !LN.myLearning(ARJUN).some((i) => i.courseId === c1.id));

// ---------- W ----------
const snap = snapshot();
for (const v of [AARAV, PRIYA, ROHAN, SNEHA, ARJUN, DIVYA]) {
  HD.ticketsFor(v); HD.queueTickets(v); HD.queueSummary(v); HD.ticketsWaitingFor(v); HD.helpdeskNoticesFor(v); HD.searchTickets(v, "a"); KB.publishedArticles(); KB.allArticles(v); KB.suggestArticles("payslip"); LN.catalogue(v); LN.myLearning(v); LN.teamTraining(v); LN.assignmentsFor(v); LN.waitingConfirmation(v); LN.trainingRecords(v, ROHAN); RM.remindersFor(v, TODAY);
}
HD.helpdeskSettings();
check("W1", "every read leaves storage as it was", snapshot() === snap);
check("W2", "no stored person is rewritten", j(S.getAllUsers()) === usersAtStart);
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);