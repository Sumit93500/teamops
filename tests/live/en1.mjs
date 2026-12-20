// usage: node en1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// EN1: pulse surveys, polls, company values and the recognition wall, the suggestion box, company events (docs/engagement.md).
//   P  one new permission (engagement:manage, 168 in 65 modules); the audit kinds and their words
//   S  surveys: who runs them, who answers, what an anonymous record holds, once only, groups of 5 and Other, comments, nothing while open
//   Q  polls: one vote each, counts only, when they show, a manager's team
//   R  company values, praise that names one, the wall, most appreciated, hidden praise; no second way to give praise
//   G  suggestions: anonymous stores no id, the receipt is the sender's alone, who reads, "You said, we did"
//   E  events: audience, RSVP, capacity, the start, the calendar layer
//   W  reads write nothing; no words in the audit trail; the reports
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const day = (iso) => { const [y, m, d] = iso.split("-").map(Number); NOW = RealDate.UTC(y, m - 1, d, 10, 0); };
day("2026-12-14");

const PM = await import("./js/config/permissions.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const SV = await import("./js/data/surveys.js");
const PL = await import("./js/data/polls.js");
const VA = await import("./js/data/company-values.js");
const FB = await import("./js/data/feedback.js");
const WA = await import("./js/data/recognition-wall.js");
const SG = await import("./js/data/suggestions.js");
const EV = await import("./js/data/company-events.js");
const CL = await import("./js/data/calendar.js");
const RP = await import("./js/data/reports.js");
const EC = await import("./js/data/engagement-common.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const j = (v) => JSON.stringify(v);
const snapshot = () => j([...mem.entries()].sort());
const raw = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const must = (r, what) => { if (!r?.ok) throw new Error(`${what}: ${j(r)}`); return r; };

const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105";
const add = (name, department) => must(S.addUser(AARAV, { name, email: `${name.toLowerCase().replace(" ", ".")}@northwind.com`, department, designation: "Associate", role: "emp", dateOfJoining: "3 Dec 2026" }), name).record.id;
const ENG2 = [add("Tara Bose", "ENG"), add("Imran Ali", "ENG"), add("Leela Das", "ENG")];   // Engineering 7
const SAL2 = [add("Nitin Roy", "SAL"), add("Farah Khan", "SAL"), add("Omar Sen", "SAL"), add("Jaya Pillai", "SAL"), add("Vivek Rai", "SAL")];   // Sales 6
const ENG = [AARAV, SNEHA, ROHAN, ARJUN, ...ENG2], SAL = [ANANYA, ...SAL2];

// ---------- P ----------
check("P1", "one new permission: engagement:manage, 168 in 65 modules, held by HR and the Admin only", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(PM.PERMISSIONS.engagement) === j(["manage"]) && [PRIYA, AARAV].every(EC.mayManageEngagement) && [KABIR, SNEHA, ROHAN, ANANYA].every((u) => !EC.mayManageEngagement(u)), `${PM.ALL_PERMISSIONS.length}`);
const KINDS = AU.AUDIT_KINDS.filter((k) => k.startsWith("engagement-"));
check("P2", "15 new audit kinds, each with words", KINDS.length === 15 && KINDS.every((k) => Boolean(AU.AUDIT_LABEL[k])), `${KINDS.length}`);

// ---------- S ----------
const Q = [{ type: "rating", text: "How was your week?", required: true }, { type: "enps", text: "Would you recommend us?", required: true }, { type: "yesno", text: "Do you have what you need?" }, { type: "single", text: "Best day?", options: ["Monday", "Friday"] }, { type: "multi", text: "What helps?", options: ["Focus", "Team", "Tools"] }, { type: "text", text: "Anything else?" }];
const fields = (o = {}) => ({ title: "Monthly pulse", intro: "Two minutes.", questions: Q, audience: "everyone", openOn: "2026-12-14", closeOn: "2026-12-18", ...o });
check("S1", "only HR and the Admin create a survey", !SV.saveSurvey(SNEHA, fields()).ok && !SV.saveSurvey(ROHAN, fields()).ok);
const sid = must(SV.saveSurvey(PRIYA, fields()), "save").id;
check("S2", "it starts as a draft, anonymous by default, and nobody sees it", raw("engagement-surveys").list[0].status === "draft" && raw("engagement-surveys").list[0].anonymous === true && SV.mySurveys(ROHAN).length === 0 && SV.surveyForm(ROHAN, sid) === null);
must(SV.openSurvey(PRIYA, sid), "open");
check("S3", "open: in the audience it is waiting; a draft can't be changed any more", SV.surveysWaiting(ROHAN) === 1 && !SV.saveSurvey(PRIYA, fields(), sid).ok);
check("S4", "results are nobody's while it is open, HR's included", SV.surveyResults(PRIYA, sid) === null && SV.participationOf(PRIYA, sid).answered === 0);
const ans = (rating, enps, o = {}) => ({ q1: rating, q2: enps, q3: "yes", q4: "Friday", q5: ["Team"], ...o });
check("S5", "a required question must be answered, a wrong value is refused", !SV.answerSurvey(ROHAN, sid, { q2: 9 }).ok && !SV.answerSurvey(ROHAN, sid, ans(6, 9)).ok && !SV.answerSurvey(ROHAN, sid, ans(4, 11)).ok && !SV.answerSurvey(ROHAN, sid, ans(4, 9, { q4: "Sunday" })).ok);
const who = [...ENG, ...SAL, KABIR, MEERA, PRIYA];
who.forEach((u, i) => must(SV.answerSurvey(u, sid, ans((i % 5) + 1, i % 11, { q6: i < 6 ? `Comment number ${9 - i}` : "" })), u));
const rows = raw(`engagement-answers:${sid}`).list;
check("S6", "an anonymous answer holds no user id and no time: only the closing week", rows.length === who.length && rows.every((r) => !("userId" in r) && !/EMP-/.test(j(r)) && !/\d\d:\d\d|2026-12-14/.test(j(r)) && r.week === "2026-W51"), j(rows[0]));
check("S7", "the list is kept in id order, not in the order of arrival", j(rows.map((r) => r.id)) === j(rows.map((r) => r.id).sort()));
check("S8", "a team of fewer than 5 is not written on the answer", rows.every((r) => [null, "ENG", "SAL"].includes(r.dept)) && rows.filter((r) => r.dept === null).length === 3);
check("S9", "who answered is a list of its own, sorted, with no tie to an answer", j(raw(`engagement-participation:${sid}`).users) === j([...who].sort()) && raw(`engagement-participation:${sid}`).users.every((u) => !j(rows).includes(u)));
check("S10", "once each: a second answer is refused, and the form is gone", !SV.answerSurvey(ROHAN, sid, ans(1, 1)).ok && SV.surveyForm(ROHAN, sid) === null && SV.mySurveys(ROHAN)[0].answered === true && SV.surveysWaiting(ROHAN) === 0);
check("S11", "answering leaves no audit row", !AU.allEvents().some((e) => e.kind === "engagement-survey-answered" || (e.kind.startsWith("engagement-") && who.includes(e.actorId) && e.actorId !== PRIYA)));
check("S12", "the person sees no answer text, only that they answered", !j(SV.mySurveys(ROHAN)).includes("Comment number"));
check("S13", "still nothing for anyone while open; only the overall count", SV.surveyResults(PRIYA, sid) === null && SV.participationOf(PRIYA, sid).answered === 16 && SV.participationByDepartment(PRIYA).length === 1 && SV.participationByDepartment(PRIYA)[0].department === "Everyone");
day("2026-12-19");
const r = SV.surveyResults(PRIYA, sid);
check("S14", "after the closing day HR sees the results, nobody else does", r && !r.few && r.questions[0].answers === 16 && SV.surveyResults(SNEHA, sid) === null && SV.surveyResults(ROHAN, sid) === null && SV.allSurveys(ROHAN) === null && SV.participationOf(ROHAN, sid) === null);
check("S15", "a small rest takes the smallest team into Other with it", j(r.departments.map((d) => [d.name, d.answers])) === j([["Engineering", 7], ["Other", 9]]), j(r.departments.map((d) => [d.name, d.answers])));
check("S16", "every group shown has 5 or more, and so does what is left over per question", r.departments.every((d) => d.answers >= 5 && d.questions.every((q) => q.few || q.answers >= 5)));
const comments = r.questions.find((q) => q.id === "q6");
check("S17", "comments are in word order, bare: no time, no name", comments.comments.length === 6 && comments.comments.every((c) => /^Comment number \d$/.test(c)) && j(comments.comments) === j([...comments.comments].sort()));
check("S18", "the answer's id never leaves with the results", rows.every((row) => !j(r).includes(row.id)));
check("S30", "results, counts and report rows name nobody: who answered is joined to nothing", !/EMP-\d/.test(j([r, SV.participationOf(PRIYA, sid), SV.participationByDepartment(PRIYA), SV.resultRows(PRIYA)])));
check("S19", "HR hides a comment by its words; an employee can't", !SV.hideComment(ROHAN, sid, "q6", "Comment number 9").ok && SV.hideComment(PRIYA, sid, "q6", "Comment number 9").ok && !SV.surveyResults(PRIYA, sid).questions.find((q) => q.id === "q6").comments.includes("Comment number 9"));
check("S20", "close the loop: written by HR, read by the audience after the close", SV.setCloseLoop(PRIYA, sid, "We will fix the tools.").ok && SV.mySurveys(ROHAN)[0].closeLoop === "We will fix the tools." && !SV.setCloseLoop(ROHAN, sid, "x").ok);
check("S21", "a closed survey takes no answer and can't be opened again", !SV.answerSurvey(VIKRAM, sid, ans(3, 3)).ok && !SV.openSurvey(PRIYA, sid).ok);
// a second one of the same title, only five Engineering and one more: the rest is hidden, and compared with the first
day("2026-12-20");
const s2 = must(SV.saveSurvey(PRIYA, fields({ openOn: "2026-12-20", closeOn: "2026-12-22" })), "save2").id;
must(SV.openSurvey(PRIYA, s2), "open2");
[...ENG.slice(0, 5), VIKRAM].forEach((u) => must(SV.answerSurvey(u, s2, ans(5, 10, { q6: "Good" })), u));
check("S22", "close it early: read only, and results show", SV.closeSurvey(PRIYA, s2).ok && SV.surveyResults(PRIYA, s2) !== null);
const r2 = SV.surveyResults(PRIYA, s2);
check("S23", "one person outside the big team leaves no breakdown at all", r2.departments.length === 0, j(r2.departments.map((d) => d.answers)));
check("S24", "it is compared with the survey of the same title before it", r2.previous?.id === sid && r2.previous.rows.some((x) => x.now === 5));
const s3 = must(SV.saveSurvey(PRIYA, fields({ title: "Tiny", audience: "OPS", openOn: "2026-12-20", closeOn: "2026-12-22" })), "save3").id;
must(SV.openSurvey(PRIYA, s3), "open3");
check("S25", "only its audience sees it and answers it", SV.surveysWaiting(VIKRAM) === 1 && SV.surveysWaiting(ROHAN) === 0 && SV.surveyForm(ROHAN, s3) === null && !SV.answerSurvey(ROHAN, s3, ans(3, 3)).ok);
must(SV.answerSurvey(VIKRAM, s3, ans(3, 3, { q6: "Only me here" })), "vik");
must(SV.closeSurvey(PRIYA, s3), "close3");
const r3 = SV.surveyResults(PRIYA, s3);
check("S26", "under 5 answers: nothing but the count", r3.few === true && !("questions" in r3) && !j(r3).includes("Only me"));
const s4 = must(SV.saveSurvey(PRIYA, fields({ title: "Event feedback", anonymous: false, openOn: "2026-12-20", closeOn: "2026-12-22" })), "save4").id;
must(SV.openSurvey(PRIYA, s4), "open4");
must(SV.answerSurvey(ROHAN, s4, ans(4, 8)), "named");
check("S27", "a named survey says so and records the id, and no other one does", SV.surveyForm(SNEHA, s4).anonymous === false && raw(`engagement-answers:${s4}`).list[0].userId === ROHAN);
check("S28", "a draft only can be deleted", !SV.deleteSurvey(PRIYA, sid).ok && SV.deleteSurvey(PRIYA, must(SV.saveSurvey(PRIYA, fields({ title: "Gone" })), "g").id).ok);
check("S29", "a choice question needs two different choices", !SV.saveSurvey(PRIYA, fields({ questions: [{ type: "single", text: "Pick one?", options: ["A", "a"] }] })).ok && !SV.saveSurvey(PRIYA, fields({ audience: "NOPE" })).ok);

// ---------- Q ----------
day("2026-12-14");
const P = (o = {}) => ({ question: "Which lunch?", options: ["Dosa", "Pasta"], closeOn: "2026-12-16", audience: "everyone", ...o });
check("Q1", "HR polls anyone; a manager only their team; others nobody", !PL.createPoll(ROHAN, P()).ok && !PL.createPoll(SNEHA, P()).ok && !PL.mayCreatePoll(ANANYA) && PL.mayCreatePoll(SNEHA) && PL.mayCreatePoll(PRIYA));
const pid = must(PL.createPoll(PRIYA, P()), "poll").id;
const tid = must(PL.createPoll(SNEHA, P({ audience: "team", question: "Stand-up time?" })), "team").id;
check("Q2", "a team poll is for the team: a colleague outside it sees and votes nothing", PL.pollsFor(ROHAN).some((p) => p.id === tid) && !PL.pollsFor(ANANYA).some((p) => p.id === tid) && !PL.pollsFor(PRIYA).some((p) => p.id === tid) && !PL.votePoll(ANANYA, tid, "o1").ok && !PL.votePoll(SNEHA, tid, "o1").ok);
check("Q3", "before voting there are no counts", PL.pollsFor(ROHAN).find((p) => p.id === pid).total === null && !("count" in PL.pollsFor(ROHAN).find((p) => p.id === pid).options[0]) && PL.dashboardPoll(ROHAN) !== null);
must(PL.votePoll(ROHAN, pid, "o1"), "v1");
check("Q4", "one choice unless several are allowed", !PL.votePoll(SNEHA, pid, ["o1", "o2"]).ok && !PL.votePoll(SNEHA, pid, "o9").ok);
check("Q5", "voting again changes the vote, it isn't counted twice", PL.votePoll(ROHAN, pid, "o2").ok && Object.keys(raw(`engagement-poll-votes:${pid}`).votes).length === 1 && j(raw(`engagement-poll-votes:${pid}`).votes[ROHAN]) === j(["o2"]));
check("Q6", "with fewer than 5 answers a voter still sees no counts", PL.pollsFor(ROHAN).find((p) => p.id === pid).total === null && PL.pollsFor(ROHAN).find((p) => p.id === pid).waitingFor === 5);
for (const u of [SNEHA, ARJUN, VIKRAM, KABIR]) must(PL.votePoll(u, pid, "o1"), u);
const seen = PL.pollsFor(ROHAN).find((p) => p.id === pid), unvoted = PL.pollsFor(ANANYA).find((p) => p.id === pid), creator = PL.pollsFor(PRIYA).find((p) => p.id === pid);
check("Q7", "from 5 answers a voter sees counts; one who has not voted, and the creator, see none", seen.total === 5 && seen.options[0].count === 4 && seen.options[1].count === 1 && unvoted.total === null && creator.total === null);
check("Q8", "no view of a poll names a voter", ![ROHAN, SNEHA, ARJUN, VIKRAM, KABIR].some((u) => j(seen).includes(u)));
check("Q9", "the dashboard offers one poll the person has not answered", PL.dashboardPoll(ANANYA)?.id === pid && PL.dashboardPoll(ROHAN)?.id === tid);
day("2026-12-17");
check("Q10", "after the closing day: counts for everyone in it, no more votes", PL.pollsFor(ANANYA).find((p) => p.id === pid).total === 5 && !PL.votePoll(ANANYA, pid, "o1").ok && PL.dashboardPoll(ANANYA) === null);
check("Q11", "closed with fewer than 5: counts show now", (() => { const t = PL.pollsFor(ROHAN).find((p) => p.id === tid); return t.total === 0 && t.options.every((o) => o.count === 0); })());
day("2026-12-14");
const p3 = must(PL.createPoll(PRIYA, P({ question: "Another one?" })), "p3").id;
check("Q12", "only HR or its creator closes a poll", !PL.closePoll(ROHAN, p3).ok && PL.closePoll(PRIYA, p3).ok && !PL.closePoll(PRIYA, p3).ok);

// ---------- R ----------
check("R1", "five values are shipped and nothing is stored until HR saves", VA.companyValues().length === 5 && raw("engagement-values") === null);
const TAG = VA.companyValues()[0].name;
const praise = (from, to, o = {}) => FB.giveFeedback(from, { to, kind: "praise", tag: TAG, text: "Great help with the release.", visibility: "public", ...o });
const f1 = must(praise(ROHAN, SNEHA), "f1").id;
must(praise(ARJUN, SNEHA), "f2");
must(praise(SNEHA, ROHAN, { tag: "Teamwork" }), "f3");
must(praise(ANANYA, ARJUN, { visibility: "person" }), "private");
must(praise(KABIR, ARJUN, { visibility: "manager" }), "mgr");
check("R2", "praise may name a company value or a competency; constructive can't name a value", raw("perf-feedback").list[0].valueId === "v-1" && !("valueId" in raw("perf-feedback").list[2]) && !FB.giveFeedback(ROHAN, { to: SNEHA, kind: "constructive", tag: TAG, text: "Some words here.", visibility: "person" }).ok);
const wall = WA.wallPraise(ANANYA);
check("R3", "the wall has public praise only, newest first", wall.length === 3 && wall.every((f) => f.visibility === "public") && !wall.some((f) => f.to === ARJUN), j(wall.map((f) => [f.from, f.to, f.visibility])));
check("R4", "filters by value and by month", WA.wallPraise(ANANYA, { valueId: "v-1" }).length === 2 && WA.wallPraise(ANANYA, { month: "2026-11" }).length === 0 && j(WA.wallMonths(ANANYA)) === j(["2026-12"]));
check("R5", "most appreciated counts public praise in the month", j(WA.mostAppreciated(ANANYA, "2026-12").map((x) => [x.id, x.count])) === j([[SNEHA, 2], [ROHAN, 1]]));
must(FB.setPraiseHidden(SNEHA, f1, true), "hide");
check("R6", "hidden praise is off the wall, and whoever hid one is not ranked", !WA.wallPraise(ANANYA).some((f) => f.id === f1) && !WA.mostAppreciated(ANANYA, "2026-12").some((x) => x.id === SNEHA));
check("R7", "their own tab still has both, and what they gave", WA.myPraise(SNEHA).received.length === 2 && WA.myPraise(SNEHA).given.length === 1 && WA.myPraise(ARJUN).received.length === 2);
check("R8", "the wall module only reads: praise is given in one place", Object.keys(WA).every((k) => !/give|add|post|save|send|set/i.test(k)));
const V = (n) => VA.companyValues().slice(0, n);
check("R9", "HR keeps 3 to 8 values", !VA.saveValues(ROHAN, V(4)).ok && !VA.saveValues(PRIYA, V(2)).ok && !VA.saveValues(PRIYA, [...V(5), ...V(5)]).ok && VA.saveValues(PRIYA, V(3)).ok && VA.companyValues().length === 3);
must(VA.saveValues(PRIYA, [...V(3), { name: "Kindness", color: "teal", meaning: "Be kind." }]), "add value");
check("R10", "a new value gets a new id, never an old one's", VA.companyValues().at(-1).id === "v-6");

// ---------- G ----------
const send = (u, o = {}) => SG.sendSuggestion(u, { category: "idea", text: "Put a kettle on the second floor.", ...o });
check("G1", "a category and 10 characters at least", !send(ROHAN, { category: "x" }).ok && !send(ROHAN, { text: "short" }).ok);
const a = must(send(ROHAN, { anonymous: true, file: { name: "rohan-photo.pdf", bytes: new TextEncoder().encode("%PDF-1.4 x") } }), "anon");
const stored = raw("engagement-suggestions").list[0];
check("G2", "an anonymous one stores no id, no name, no day: the week, and a renamed file", !j(stored).includes(ROHAN) && !("by" in stored) && !/rohan|2026-12-14/i.test(j(stored)) && stored.sentWeek === "2026-W51" && stored.file.name === "attachment.pdf", j({ ...stored, file: stored.file?.name }));
check("G3", "the receipt code is shown once and kept in the sender's own key; the record has only its hash", a.code?.length === 12 && j(raw(`engagement-receipts:${ROHAN}`).codes) === j([a.code]) && !j(stored).includes(a.code));
check("G4", "no audit row for an anonymous one", !AU.allEvents().some((e) => e.kind === "engagement-suggestion-sent"));
const b = must(send(SNEHA, { category: "safety", text: "The back stairs light is broken." }), "named");
check("G5", "a named one is its sender's and HR's; a colleague sees neither", SG.mySuggestions(SNEHA).length === 1 && SG.mySuggestions(ROHAN).length === 1 && SG.mySuggestions(ARJUN).length === 0 && SG.allSuggestions(ARJUN) === null && SG.suggestionFile(ARJUN, a.id) === null);
const hrList = SG.allSuggestions(PRIYA);
check("G6", "HR reads both; the anonymous one has no sender and no code", hrList.length === 2 && hrList.find((s) => s.id === a.id).from === null && hrList.find((s) => s.id === b.id).from === "Sneha Rao" && !j(hrList).includes(a.code) && !j(hrList).includes(stored.code));
check("G7", "a reply reaches the sender by their code", SG.answerSuggestion(PRIYA, a.id, { status: "planned", reply: "Ordered, arriving next week." }).ok && SG.mySuggestions(ROHAN)[0].reply === "Ordered, arriving next week." && !SG.answerSuggestion(ROHAN, a.id, { status: "done" }).ok);
check("G8", "declining and sharing need a reply", !SG.answerSuggestion(PRIYA, b.id, { status: "declined" }).ok && !SG.answerSuggestion(PRIYA, b.id, { shared: true }).ok && SG.sharedSuggestions(ARJUN).length === 0);
must(SG.answerSuggestion(PRIYA, b.id, { status: "done", reply: "Fixed on Monday.", shared: true }), "share");
check("G9", "You said, we did: the words and the reply, never the sender", SG.sharedSuggestions(ARJUN).length === 1 && !j(SG.sharedSuggestions(ARJUN)).includes(SNEHA) && !j(SG.sharedSuggestions(ARJUN)).includes("Sneha"));
check("G10", "an attachment is checked", !send(ROHAN, { file: { name: "a.pdf", bytes: new TextEncoder().encode("not a pdf") } }).ok);
check("G11", "the trail has ids and states only", AU.allEvents().filter((e) => e.kind.startsWith("engagement-")).every((e) => !/kettle|stairs|Ordered|tools|Comment number|lunch|Dosa/i.test(e.detail)));

// ---------- E ----------
day("2026-12-14");
const E = (o = {}) => ({ title: "Year-end lunch", date: "2026-12-21", start: "13:00", end: "15:00", location: "Cafeteria", audience: "everyone", rsvp: true, capacity: 2, ...o });
check("E1", "only HR or the Admin create an event", !EV.saveEvent(SNEHA, E()).ok && !EV.saveEvent(PRIYA, E({ end: "12:00" })).ok && !EV.saveEvent(PRIYA, E({ capacity: 0 })).ok);
const eid = must(EV.saveEvent(PRIYA, E()), "event").id;
const oid = must(EV.saveEvent(PRIYA, E({ title: "Ops huddle", audience: "OPS", capacity: "" })), "ops").id;
check("E2", "a draft is nobody's", EV.eventsFor(ROHAN).length === 0 && !EV.rsvp(ROHAN, eid, "yes").ok);
must(EV.publishEvent(PRIYA, eid), "pub"); must(EV.publishEvent(PRIYA, oid), "pub2");
check("E3", "only its audience sees and answers it", EV.eventsFor(ROHAN).length === 1 && EV.eventsFor(VIKRAM).length === 2 && !EV.rsvp(ROHAN, oid, "yes").ok);
must(EV.rsvp(ROHAN, eid, "yes"), "r1"); must(EV.rsvp(SNEHA, eid, "yes"), "r2");
check("E4", "the places are not exceeded", !EV.rsvp(ARJUN, eid, "yes").ok && EV.rsvp(ARJUN, eid, "maybe").ok && EV.eventsFor(ARJUN)[0].going === 2 && EV.eventsFor(ARJUN)[0].full === true);
check("E5", "change your answer until it starts; a place comes free", EV.rsvp(SNEHA, eid, "no").ok && EV.rsvp(ARJUN, eid, "yes").ok && EV.rsvp(SNEHA, eid, "maybe").ok);
check("E6", "a person sees their own answer and how many are going; no names", EV.eventsFor(SNEHA)[0].mine === "maybe" && !j(EV.eventsFor(SNEHA)).includes(ROHAN) && EV.allEvents(SNEHA) === null);
check("E7", "HR sees the counts", j(EV.allEvents(PRIYA).find((e) => e.id === eid).counts) === j({ yes: 2, maybe: 1, no: 0 }));
const layer = (u, o = {}) => CL.calendarItems(u, "2026-12-01", "2026-12-31", { layers: ["events"], ...o });
check("E8", "the calendar has an Events layer by audience", CL.LAYERS.includes("events") && layer(ROHAN).map((i) => i.title).join() === "Year-end lunch" && layer(VIKRAM).length === 2 && layer(ROHAN)[0].detail.includes("13:00"));
day("2026-12-21");
NOW = new RealDate("2026-12-21T14:00:00").getTime();
check("E9", "no answer once it has started", !EV.rsvp(SNEHA, eid, "no").ok && EV.eventsFor(SNEHA)[0].mayAnswer === false);
day("2026-12-14");
must(EV.cancelEvent(PRIYA, eid), "cancel");
check("E10", "cancelled: it stays for those going, struck through; others lose it", layer(ROHAN)[0]?.status === "cancelled" && layer(SNEHA).length === 0 && EV.eventsFor(SNEHA).length === 0 && !EV.rsvp(ROHAN, eid, "no").ok);
check("E11", "a cancelled event isn't edited", !EV.saveEvent(PRIYA, E(), eid).ok);

// ---------- W ----------
const before = snapshot();
SV.mySurveys(ROHAN); SV.surveyResults(PRIYA, sid); SV.participationByDepartment(PRIYA); PL.pollsFor(ROHAN); PL.dashboardPoll(ANANYA); WA.wallPraise(ROHAN); WA.myPraise(ROHAN); VA.companyValues(); SG.mySuggestions(ROHAN); SG.allSuggestions(PRIYA); EV.eventsFor(ROHAN); EV.allEvents(PRIYA); layer(ROHAN);
check("W1", "reading writes nothing", snapshot() === before);
const reports = RP.reportsFor(PRIYA).map((x) => x.id);
check("W2", "two reports, for engagement:manage", reports.includes("survey-participation") && reports.includes("engagement-results") && !RP.reportsFor(KABIR).some((x) => /survey|engagement/.test(x.id)));
const pr = SV.participationByDepartment(PRIYA), rr = SV.resultRows(PRIYA);
check("W3", "the reports have counts only and no group under 5", !/EMP-|Rohan|Sneha/.test(j(pr) + j(rr)) && rr.every((x) => x.answers >= 5) && pr.filter((x) => x.department !== "Everyone").every((x) => x.people >= 5), j(pr.filter((x) => x.people < 5)));
console.log(`${passed} passed, ${failed} failed`);