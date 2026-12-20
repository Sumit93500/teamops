// usage: node pm2.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// PM2: manager reviews, calibration, results, 360 feedback, improvement plans, recommendations (docs/performance-2.md).
//   P  permissions stay 167; the audit kinds and their words; the two HR kinds and their SLA; the rating step of a cycle
//   M  the manager review: who writes it, the draft is theirs alone, what submitting needs, the reviewer (a change of manager, HR's choice, nobody)
//   S  HR and the self-review: closed before calibration, an audit row at every opening
//   K  calibration: the board, a change with a reason, the history, the lock and the unlock, who reads which rating
//   R  the release: nothing before the day; what the person reads and what they never read; early release; past reviews
//   A  acknowledge and the one appeal: who reads it, who decides it, the SLA, the answer
//   F  360: the list, who approves it, one answer each, nothing before the window closes, 3 answers, no responder anywhere
//   I  improvement plans: HR approves the start, who sees it, checkpoints, the outcome, nowhere else
//   N  recommendations: after the lock, HR decides, the person never, no salary and no job record changes
//   G  goals that moved up to HR; the 1:1 actions count
//   T  the five reports: counts, no names
//   W  reads write nothing; no words in the audit trail; a closed cycle is read only; the stores
// The clock is a fixed instant (18:00 UTC), the same date in India, UTC and Los Angeles except that India is past midnight: every day is passed in or read back.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const day = (iso) => { const [y, m, d] = iso.split("-").map(Number); NOW = RealDate.UTC(y, m - 1, d, 10, 0); };   // 10:00 UTC: the same date in the three zones
day("2026-12-11");

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AP = await import("./js/data/approvers.js");
const CY = await import("./js/data/perf-cycles.js");
const GO = await import("./js/data/perf-goals.js");
const OO = await import("./js/data/one-on-ones.js");
const SR = await import("./js/data/self-reviews.js");
const ST = await import("./js/data/perf-stages.js");
const MR = await import("./js/data/manager-reviews.js");
const CA = await import("./js/data/calibration.js");
const RR = await import("./js/data/review-results.js");
const P3 = await import("./js/data/peer-360.js");
const IP = await import("./js/data/improvement-plans.js");
const RC = await import("./js/data/pay-recommendations.js");
const RP = await import("./js/data/reports.js");
const SD = await import("./js/data/search-data.js");
const DI = await import("./js/data/directory.js");
const CL = await import("./js/data/calendar.js");
const RE = await import("./js/data/reporting.js");
const EH = await import("./js/data/employment-history.js");
const RM = await import("./js/data/reminders.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const j = (v) => JSON.stringify(v);
const snapshot = () => j([...mem.entries()].sort());
const raw = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const put = (k, v) => mem.set(`officeos:${k}`, j(v));
const nameOf = (id) => S.getUser(id).name;

const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", VIKRAM = "EMP-1088", ARJUN = "EMP-1105", DIVYA = "EMP-1061";
const EVERYONE = [AARAV, PRIYA, KABIR, ANANYA, MEERA, SNEHA, ROHAN, ARJUN, VIKRAM], HR = [PRIYA, AARAV];
// Kabir is Sneha's manager here, so he is the next level up of Rohan and Arjun. He holds no performance:manage.
S.updateUser(AARAV, SNEHA, { reportingManagerId: KABIR });
const usersAtStart = j(S.getAllUsers());
const trail = () => AU.allEvents().filter((e) => e.kind.startsWith("perf-"));

// ---------- P ----------
check("P1", "no permission is added: 167 in 64 modules, performance:manage with HR and the Admin", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */ /* PY1 (behaviour: payroll:settings) */ /* RC1 (behaviour: recruitment:manage) */ /* EN1 (behaviour: engagement:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && j(PM.PERMISSIONS.performance) === j(["manage"]) && HR.every((u) => CY.mayManagePerformance(u)) && [KABIR, SNEHA, ROHAN].every((u) => !CY.mayManagePerformance(u)), `${PM.ALL_PERMISSIONS.length}`);
const KINDS = AU.AUDIT_KINDS.filter((k) => /^perf-/.test(k) && !/^perf-cycle-/.test(k));
check("P2", "27 new audit kinds, each with words", KINDS.length === 27 && KINDS.every((k) => Boolean(AU.AUDIT_LABEL[k])), `${KINDS.length}`);
check("P3", "an appeal has 5 working days, an improvement plan 2; both go to HR", j(AP.HR_KINDS) === j(["appeal", "pip"]) && AP.SLA_DEFAULTS.appeal === 5 && AP.SLA_DEFAULTS.pip === 2 && AP.hrRoute({ kind: "pip", sentOn: "2026-12-11" }, "2026-12-11").via === "hr");
check("P4", "nobody hands them on", AP.delegationProblem(SNEHA, { toId: KABIR, from: "2026-12-14", to: "2026-12-15", kinds: ["appeal"] }, "2026-12-11")?.field === "kinds" && AP.delegationProblem(SNEHA, { toId: KABIR, from: "2026-12-14", to: "2026-12-15", kinds: ["goal"] }, "2026-12-11") === null, j(AP.delegationProblem(SNEHA, { toId: KABIR, from: "2026-12-14", to: "2026-12-15", kinds: ["goal"] }, "2026-12-11")));
check("P5", "late after more than its working days", !AP.hrRoute({ kind: "pip", sentOn: "2026-12-11" }, "2026-12-15").late && AP.hrRoute({ kind: "pip", sentOn: "2026-12-11" }, "2026-12-16").late && !AP.hrRoute({ kind: "appeal", sentOn: "2026-12-11" }, "2026-12-18").late && AP.hrRoute({ kind: "appeal", sentOn: "2026-12-11" }, "2026-12-21").late);

// ---------- the cycle ----------
const phases = (g, s, m, r) => ({ goals: { from: g[0], to: g[1] }, self: { from: s[0], to: s[1] }, manager: { from: m[0], to: m[1] }, results: { from: r[0], to: r[1] } });
const base = (o = {}) => ({ name: "Half year to March 2027", start: "2026-10-01", end: "2027-03-31", phases: phases(["2026-12-01", "2026-12-20"], ["2027-01-04", "2027-01-15"], ["2027-01-18", "2027-01-29"], ["2027-02-15", "2027-02-26"]), audience: "everyone", scale: CY.DEFAULT_SCALE.map((s) => ({ ...s })), competencies: CY.DEFAULT_COMPETENCIES.slice(0, 2).map((c) => ({ ...c })), ...o });
const made = CY.saveCycle(PRIYA, base());
check("P6", "a cycle without a step stores none, and rates in whole numbers", made.ok && !("step" in CY.getCycle("PC-1")) && j(MR.ratingSteps(CY.getCycle("PC-1"))) === j([1, 2, 3, 4, 5]));
check("P7", "halves or tenths when HR picks it, nothing else", !CY.saveCycle(PRIYA, base({ id: "PC-1", step: 0.3 })).ok && CY.saveCycle(PRIYA, base({ id: "PC-1", step: 0.1 })).ok && MR.ratingSteps(CY.getCycle("PC-1")).length === 41 && CY.saveCycle(PRIYA, base({ id: "PC-1" })).ok && !("step" in CY.getCycle("PC-1")) && CY.saveCycle(PRIYA, base({ id: "PC-1", step: 0.5 })).ok && j(MR.ratingSteps(CY.getCycle("PC-1"))) === j([1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]));
CY.openCycle(PRIYA, "PC-1");
const C = "PC-1", cyc = () => CY.getCycle(C);
check("P8", "open: the step stays as it is; a rating between two steps counts with the upper one", !CY.saveCycle(PRIYA, base({ id: "PC-1", step: 1 })).ok && CY.getCycle(C).step === 0.5 && MR.bucketOf(cyc(), 3.5) === 4 && MR.bucketOf(cyc(), 3.4) === 3 && MR.bucketOf(cyc(), 5) === 5 && MR.ratingWords(cyc(), 3.5) === "3.5, Exceeds expectations");

// goals and self-reviews the reviews are built on
const gf = (o = {}) => ({ type: "individual", title: "Close forty tickets", description: "", weight: 60, measure: { kind: "number", target: 40, unit: "tickets" }, startOn: "2026-12-01", dueOn: "2027-03-31", alignedTo: null, ...o });
const g1 = GO.createGoal(ROHAN, gf());
GO.sendGoal(ROHAN, g1.id); GO.decideGoal(SNEHA, g1.id, "approve");
const g2 = GO.createGoal(ROHAN, gf({ title: "A goal never sent", weight: 10 }));
day("2027-01-05");
const selfAnswers = (w) => ({ competencies: Object.fromEntries(cyc().competencies.map((c) => [c.id, { rating: 4, comment: `${w} on ${c.id}` }])), goals: {}, overall: `${w} overall words`, grow: `${w} grow words` });
for (const [u, w] of [[ROHAN, "Selfrohan"], [ARJUN, "Selfarjun"], [PRIYA, "Selfpriya"]]) SR.submitSelfReview(u, { ...selfAnswers(w), goals: Object.fromEntries(SR.mySelfReview(u).goals.map((g) => [g.id, { rating: 4, comment: `${w} on a goal` }])) });
SR.saveSelfReview(MEERA, { overall: "Draftmeera words" });

// ---------- M ----------
const answers = (o = {}) => ({ competencies: Object.fromEntries(cyc().competencies.map((c) => [c.id, { rating: 3, comment: `Bosswords ${c.id}` }])), goals: { [g1.id]: { rating: 4, comment: "Bosswords on the goal" } }, overall: 3, strengths: "Bosswords strengths", development: "Bosswords development", readyFor: "promotion", ...o });
check("M1", "not before the phase: nothing to write, nothing to open", MR.reviewsToWrite(SNEHA, "2027-01-15").length === 0 && MR.reviewSheet(SNEHA, ROHAN, C, "2027-01-15") === null && !MR.saveManagerReview(SNEHA, ROHAN, C, answers(), "2027-01-15").ok);
day("2027-01-19");
check("M2", "in the phase a manager has their direct reports, nobody else has them", j(MR.reviewsToWrite(SNEHA).map((r) => r.userId).sort()) === j([ROHAN, ARJUN].sort()) && MR.reviewsToWrite(KABIR).every((r) => [MEERA, SNEHA].includes(r.userId)) && MR.reviewsToWrite(ROHAN).length === 0 && MR.reviewsDue(SNEHA) === 2);
const sheet = MR.reviewSheet(SNEHA, ROHAN, C);
check("M3", "the sheet: the approved goals only, and the submitted self-review beside it", sheet.canWrite && j(sheet.goals.map((g) => g.id)) === j([g1.id]) && sheet.self.answers.overall === "Selfrohan overall words" && MR.reviewSheet(KABIR, MEERA, C).self.status === "none" && !j(MR.reviewSheet(KABIR, MEERA, C)).includes("Draftmeera"));
check("M4", "a colleague, the next manager up, HR and the person open no sheet", [ARJUN, KABIR, PRIYA, AARAV, ROHAN].every((u) => MR.reviewSheet(u, ROHAN, C) === null && !MR.saveManagerReview(u, ROHAN, C, answers()).ok));
check("M5", "nobody reviews themselves, HR neither", EVERYONE.every((u) => MR.reviewSheet(u, u, C) === null && !MR.saveManagerReview(u, u, C, answers()).ok && !MR.reviewsToWrite(u).some((r) => r.userId === u)) && !MR.assignReviewer(PRIYA, C, ROHAN, ROHAN).ok && !MR.assignReviewer(PRIYA, C, PRIYA, AARAV).ok);
const before = trail().length;
check("M6", "a draft may be unfinished, and nobody but its author reads it or learns of it", MR.saveManagerReview(SNEHA, ROHAN, C, { strengths: "Bosswords half" }).ok && MR.readManagerReview(SNEHA, ROHAN, C).strengths === "Bosswords half" && [ROHAN, ARJUN, KABIR, PRIYA, AARAV, ANANYA].every((u) => MR.readManagerReview(u, ROHAN, C) === null) && trail().length === before && CA.calibrationBoard(PRIYA, C) === null && RR.myResult(ROHAN, C) === null);
check("M7", "to submit, every rating, the overall one and both texts are needed", !MR.submitManagerReview(SNEHA, ROHAN, C, answers({ overall: null })).ok && !MR.submitManagerReview(SNEHA, ROHAN, C, answers({ goals: {} })).ok && !MR.submitManagerReview(SNEHA, ROHAN, C, answers({ strengths: "" })).ok && !MR.submitManagerReview(SNEHA, ROHAN, C, answers({ competencies: {} })).ok && !MR.saveManagerReview(SNEHA, ROHAN, C, answers({ overall: 3.2 })).ok && !MR.saveManagerReview(SNEHA, ROHAN, C, answers({ readyFor: "dismissal" })).ok && !MR.saveManagerReview(SNEHA, ROHAN, C, answers({ strengths: "<b>x</b>" })).ok);
check("M8", "submitted: locked, for its author too, and one audit row with no words", MR.submitManagerReview(SNEHA, ROHAN, C, answers({ overall: 3.5 })).ok && !MR.saveManagerReview(SNEHA, ROHAN, C, answers()).ok && !MR.submitManagerReview(SNEHA, ROHAN, C, answers()).ok && MR.readManagerReview(SNEHA, ROHAN, C).status === "submitted" && trail()[0].kind === "perf-review-submitted" && trail()[0].userId === null && !/3\.5|Bosswords/.test(trail()[0].detail));
check("M9", "HR doesn't read it before calibration; they read the count", HR.every((u) => MR.readManagerReview(u, ROHAN, C) === null && CA.calibrationBoard(u, C) === null) && MR.completionOf(C).submitted === 1 && MR.completionOf(C, [ARJUN]).submitted === 0);
// the manager changes in the middle: the reviewer is whoever it was when the phase began
day("2027-01-20");
const moved = EH.recordJobChange(PRIYA, ARJUN, { field: "reportingManager", to: KABIR, effective: "2027-01-20", reason: "Team move" });
check("M10", "a new manager in the middle of the phase doesn't take the review over", RE.managerOf(ARJUN) === KABIR && MR.reviewerOf(cyc(), ARJUN) === SNEHA && MR.reviewSheet(SNEHA, ARJUN, C).canWrite && MR.reviewSheet(KABIR, ARJUN, C) === null && !MR.saveManagerReview(KABIR, ARJUN, C, answers({ goals: {} })).ok, j([moved, RE.managerOf(ARJUN), MR.reviewerOf(cyc(), ARJUN)]));
check("M16", "the manager on the phase's first day reviews, not the one of the cycle's first day", EH.employmentOn(ARJUN, "2026-12-15").reportingManager === SNEHA && MR.managerAtStart({ start: "2026-12-15", phases: { manager: { from: AP.todayLocal() } } }, ARJUN) === KABIR);
check("M11", "unless HR sets them: written down, and then the first one can't", !MR.assignReviewer(SNEHA, C, ARJUN, KABIR).ok && !MR.assignReviewer(PRIYA, C, ARJUN, ROHAN).ok && MR.assignReviewer(PRIYA, C, ARJUN, KABIR).ok && trail()[0].kind === "perf-reviewer-set" && !MR.saveManagerReview(SNEHA, ARJUN, C, answers({ goals: {} })).ok && MR.reviewSheet(KABIR, ARJUN, C).canWrite && MR.assignReviewer(PRIYA, C, ARJUN, SNEHA).ok && MR.reviewSheet(KABIR, ARJUN, C) === null);
const lone = EVERYONE.filter((u) => MR.managerAtStart(cyc(), u) === null);
check("M12", "nobody manages them: no reviewer until HR sets one or takes it", lone.length > 0 && lone.every((u) => MR.reviewerOf(cyc(), u) === null) && MR.reviewersFor(PRIYA, C).find((r) => r.userId === lone.find((u) => u !== PRIYA)).reviewerId === null && MR.assignReviewer(PRIYA, C, lone.find((u) => u !== PRIYA), PRIYA).ok && MR.reviewSheet(PRIYA, lone.find((u) => u !== PRIYA), C).canWrite, j(lone));
check("M13", "who reviews whom: HR only, without a status, never their own line", MR.reviewersFor(SNEHA, C) === null && !MR.reviewersFor(PRIYA, C).some((r) => r.userId === PRIYA) && !/draft|submitted/.test(j(MR.reviewersFor(PRIYA, C))));
MR.submitManagerReview(SNEHA, ARJUN, C, answers({ goals: {}, overall: 2, strengths: "Bosswords arjun" }));
MR.submitManagerReview(KABIR, MEERA, C, answers({ goals: {}, overall: 4 }));
MR.submitManagerReview(KABIR, SNEHA, C, answers({ goals: {}, overall: 5 }));
MR.assignReviewer(AARAV, C, PRIYA, AARAV);
MR.submitManagerReview(AARAV, PRIYA, C, answers({ goals: {}, overall: 3, strengths: "Bosswords priya" }));
check("M14", "after the phase nothing more is written or set", !MR.saveManagerReview(AARAV, KABIR, C, answers({ goals: {} }), "2027-01-30").ok && !MR.assignReviewer(PRIYA, C, KABIR, PRIYA, "2027-01-30").ok);

// ---------- S ----------
check("S1", "HR can't open a submitted self-review before calibration, nor read it any other way", HR.every((u) => !MR.openSelfReview(u, ROHAN, C).ok && SR.readSelfReview(u, ROHAN, C) === null && MR.reviewSheet(u, ROHAN, C) === null) && !trail().some((e) => e.kind === "perf-self-review-opened"));
day("2027-02-01");
check("K1", "calibration dates: HR's, after the manager review", !ST.setCalibrationDates(SNEHA, C, { from: "2027-02-01", to: "2027-02-05" }).ok && !ST.setCalibrationDates(PRIYA, C, { from: "2027-01-29", to: "2027-02-05" }).ok && !ST.setCalibrationDates(PRIYA, C, { from: "2027-02-03", to: "2027-02-01" }).ok && !ST.stageOf(cyc()).reached && ST.setCalibrationDates(PRIYA, C, { from: "2027-02-02", to: "2027-02-05" }).ok && !ST.stageOf(cyc()).reached && CA.calibrationBoard(PRIYA, C) === null && !MR.openSelfReview(PRIYA, ROHAN, C).ok);
day("2027-02-02");
const opened = MR.openSelfReview(PRIYA, ROHAN, C);
check("S2", "at calibration HR opens it, and each opening is an audit row with ids only", opened.ok && opened.answers.overall === "Selfrohan overall words" && MR.openSelfReview(AARAV, ROHAN, C).ok && trail().filter((e) => e.kind === "perf-self-review-opened").length === 2 && trail()[0].actorId === AARAV && trail()[0].userId === ROHAN && !/Selfrohan/.test(j(trail())));
check("S3", "never a draft, never their own, and nobody else through that door", !MR.openSelfReview(PRIYA, MEERA, C).ok && !MR.openSelfReview(PRIYA, PRIYA, C).ok && [KABIR, SNEHA, ARJUN].every((u) => !MR.openSelfReview(u, ROHAN, C).ok) && SR.readSelfReview(PRIYA, ROHAN, C) === null);

// ---------- K ----------
const board = CA.calibrationBoard(PRIYA, C), rowOf = (b, u) => b.rows.find((r) => r.userId === u);
check("K2", "the board: the submitted reviews with names, not HR's own", board.stage.open && rowOf(board, ROHAN).managerRating === 3.5 && rowOf(board, ROHAN).department === "ENG" && rowOf(board, ROHAN).managerId === SNEHA && !rowOf(board, PRIYA) && board.own && !j(board).includes("Bosswords priya") && Boolean(rowOf(CA.calibrationBoard(AARAV, C), PRIYA)));
check("K3", "only performance:manage has one; the missing reviews are named", [KABIR, SNEHA, ROHAN, ANANYA].every((u) => CA.calibrationBoard(u, C) === null) && board.missing.some((m) => m.userId === ANANYA) && !board.missing.some((m) => m.userId === ROHAN));
check("K4", "a change needs a reason, another rating of the scale, and isn't about oneself", !CA.adjustRating(PRIYA, C, ROHAN, 4, "").ok && CA.adjustRating(PRIYA, C, ROHAN, 4, " ").field === "reason" && !CA.adjustRating(PRIYA, C, ROHAN, 3.5, "The same").ok && !CA.adjustRating(PRIYA, C, ROHAN, 3.7, "Between steps").ok && !CA.adjustRating(PRIYA, C, PRIYA, 5, "I deserve it").ok && !CA.adjustRating(SNEHA, C, ROHAN, 4, "Manager says so").ok && !CA.adjustRating(KABIR, C, ROHAN, 4, "Next level").ok && CA.finalRating(C, ROHAN) === 3.5);
check("K5", "a change keeps the manager's rating and every step", CA.adjustRating(PRIYA, C, ROHAN, 4.5, "Calwords one").ok && CA.adjustRating(AARAV, C, ROHAN, 4, "Calwords two").ok && CA.finalRating(C, ROHAN) === 4 && rowOf(CA.calibrationBoard(PRIYA, C), ROHAN).managerRating === 3.5 && j(rowOf(CA.calibrationBoard(PRIYA, C), ROHAN).changes.map((c) => [c.from, c.to, c.by])) === j([[3.5, 4.5, PRIYA], [4.5, 4, AARAV]]) && MR.readManagerReview(SNEHA, ROHAN, C).overall === 3.5);
check("K6", "the audit row says that, not what", trail()[0].kind === "perf-rating-calibrated" && trail()[0].userId === null && !/4|3\.5|Calwords/.test(trail()[0].detail.replace(/MR-\d+|PC-\d+/g, "")));
check("K7", "before the lock a manager knows only what they gave", j(CA.ratingFor(SNEHA, ROHAN, C)) === j({ given: 3.5, final: null, changed: false, reason: null }) && [KABIR, ARJUN, ROHAN, PRIYA].every((u) => CA.ratingFor(u, ROHAN, C) === null));
check("K8", "the distribution counts every step of the scale once", j(CA.distributionOf(cyc(), [2, 4, 3.5, 5]).map((d) => d.count)) === j([0, 1, 0, 2, 1]));
check("K9", "the lock is HR's; after it no rating changes", !CA.lockCalibration(SNEHA, C).ok && CA.lockCalibration(PRIYA, C).ok && !CA.adjustRating(PRIYA, C, ROHAN, 5, "After the lock").ok && !ST.setCalibrationDates(PRIYA, C, { from: "2027-02-03", to: "2027-02-06" }).ok && CA.finalRating(C, ROHAN) === 4 && ST.stageOf(cyc()).locked);
check("K10", "after it the manager knows the final rating and why; the next level up still nothing", j(CA.ratingFor(SNEHA, ROHAN, C)) === j({ given: 3.5, final: 4, changed: true, reason: "Calwords two" }) && CA.ratingFor(SNEHA, ARJUN, C).changed === false && CA.ratingFor(KABIR, ROHAN, C) === null && MR.readManagerReview(KABIR, ROHAN, C) === null && GO.goalsOf(KABIR, ROHAN, C).length === 0 && SR.readSelfReview(KABIR, ROHAN, C) === null);
const totals = CA.teamTotals(KABIR, C);
check("K11", "the next level up has totals of a team, no name of its people, and no ratings of a team of two", totals.some((t) => t.leadId === SNEHA && t.submitted === 1 && t.people === 1 && t.ratings === null) && !j(totals).includes(nameOf(ROHAN)) && !j(totals).includes(ROHAN), j(totals));
check("K12", "unlocking needs a reason and is written down", !CA.unlockCalibration(PRIYA, C, "").ok && !CA.unlockCalibration(SNEHA, C, "Please").ok && CA.unlockCalibration(PRIYA, C, "Calwords unlock").ok && !ST.stageOf(cyc()).locked && trail()[0].kind === "perf-calibration-unlocked" && CA.calibrationHistory(PRIYA, C)[0].note === "Calwords unlock" && CA.calibrationHistory(SNEHA, C) === null && CA.lockCalibration(PRIYA, C).ok);

// ---------- N: recommendations ----------
const unemployed = () => j([...mem.entries()].filter(([k]) => /pay|salary|payroll|job-history|employment|users/.test(k)).sort());
const payBefore = unemployed(), peopleBefore = j(S.getAllUsers());
const rec = (o = {}) => ({ kind: "increment", percentFrom: 8, percentTo: 12, amount: "", note: "Recwords why", ...o });
check("N1", "only their reviewer recommends, after the lock", RC.saveRecommendation(SNEHA, ROHAN, C, rec()).ok && [KABIR, PRIYA, ARJUN, ROHAN].every((u) => !RC.saveRecommendation(u, ROHAN, C, rec()).ok) && !RC.saveRecommendation(SNEHA, KABIR, C, rec()).ok);
check("N2", "plain numbers: a range or an amount, none with no change, a note with the rest", !RC.saveRecommendation(SNEHA, ROHAN, C, rec({ percentFrom: 12, percentTo: 8 })).ok && !RC.saveRecommendation(SNEHA, ROHAN, C, rec({ amount: 5000 })).ok && !RC.saveRecommendation(SNEHA, ROHAN, C, rec({ kind: "none" })).ok && !RC.saveRecommendation(SNEHA, ROHAN, C, rec({ note: "" })).ok && !RC.saveRecommendation(SNEHA, ROHAN, C, rec({ percentFrom: "", percentTo: "" })).ok && !RC.saveRecommendation(SNEHA, ROHAN, C, rec({ kind: "raise" })).ok && RC.saveRecommendation(SNEHA, ARJUN, C, { kind: "none", note: "" }).ok);
check("N3", "the manager and HR read it; the person, a colleague, Finance and the next level up never", RC.recommendationFor(SNEHA, ROHAN, C).record.percentTo === 12 && RC.recommendationFor(PRIYA, ROHAN, C).canDecide && [ROHAN, ARJUN, KABIR, MEERA, ANANYA].every((u) => RC.recommendationFor(u, ROHAN, C) === null && RC.recommendationsIn(u, C) === null));
const rcId = RC.recommendationFor(SNEHA, ROHAN, C).record.id;
check("N4", "HR changes it with a reason; the first numbers stay", !RC.decideRecommendation(SNEHA, rcId, { decision: "approve" }).ok && !RC.decideRecommendation(PRIYA, rcId, { decision: "change", kind: "increment", percentFrom: 6, percentTo: 8 }).ok && !RC.decideRecommendation(PRIYA, rcId, { decision: "reject", reason: "" }).ok && RC.decideRecommendation(PRIYA, rcId, { decision: "change", kind: "increment", percentFrom: 6, percentTo: 8, reason: "Recwords budget" }).ok && RC.recommendationFor(SNEHA, ROHAN, C).record.percentFrom === 8 && RC.recommendationFor(SNEHA, ROHAN, C).record.final.percentFrom === 6 && !RC.recommendationFor(SNEHA, ROHAN, C).canWrite && !RC.saveRecommendation(SNEHA, ROHAN, C, rec()).ok);
check("N5", "it is a record: no salary, no payroll and no job record moves", unemployed() === payBefore && j(S.getAllUsers()) === peopleBefore);
check("N6", "what HR settled is there for payroll, for performance:manage only, never their own", j(RC.settledRecommendations(PRIYA, C).map((r) => [r.userId, r.percentFrom, r.percentTo])) === j([[ROHAN, 6, 8]]) && RC.settledRecommendations(KABIR, C).length === 0 && RC.saveRecommendation(AARAV, PRIYA, C, rec({ kind: "bonus", percentFrom: "", percentTo: "", amount: 1000 })).ok && RC.recommendationFor(PRIYA, PRIYA, C) === null && !RC.recommendationsIn(PRIYA, C).some((r) => r.userId === PRIYA) && !j(RC.recommendationsIn(PRIYA, C)).includes(":1000"));

// ---------- F: 360 ----------
day("2027-02-03");
check("F1", "HR opens it for a cycle, inside its dates", !P3.openWindow(SNEHA, C, { from: "2027-02-03", to: "2027-02-10" }, "2027-02-03").ok && !P3.openWindow(PRIYA, C, { from: "2027-02-03", to: "2027-04-10" }, "2027-02-03").ok && P3.my360(ROHAN) === null && P3.openWindow(PRIYA, C, { from: "2027-02-03", to: "2027-02-10" }).ok && P3.my360(ROHAN).canSend);
const four = [ANANYA, MEERA, VIKRAM, PRIYA];
check("F2", "the person names up to 8 colleagues, at least 3 people besides the manager, never themself", !P3.sendList(ROHAN, [ANANYA, MEERA]).ok && !P3.sendList(ROHAN, [ANANYA, MEERA, SNEHA]).ok && !P3.sendList(ROHAN, [...four, ROHAN]).ok && !P3.sendList(ROHAN, [...four, DIVYA]).ok && P3.PEERS_MAX === 8 && P3.sendList(ROHAN, [...four, SNEHA]).ok && P3.my360(ROHAN).list.status === "waiting" && P3.my360(ROHAN).list.people.find((p) => p.id === SNEHA).as === "manager");
check("F3", "nobody is asked before the manager approves it; only the manager may", four.every((u) => P3.asksFor(u).length === 0) && [ROHAN, ARJUN, KABIR, PRIYA].every((u) => !P3.approveList(u, ROHAN, C).ok) && j(P3.listsWaitingFor(SNEHA).map((l) => l.userId)) === j([ROHAN]) && P3.listsWaitingFor(KABIR).length === 0 && P3.listFor(KABIR, ROHAN, C) === null && P3.listFor(ARJUN, ROHAN, C) === null);
check("F4", "the manager's list is the one that counts: who was taken off isn't asked, who was added is", P3.approveList(SNEHA, ROHAN, C, [ANANYA, MEERA, ARJUN, SNEHA]).ok && P3.asksFor(VIKRAM).length === 0 && P3.asksFor(PRIYA).length === 0 && P3.asksFor(ARJUN).length === 1 && P3.asksFor(ANANYA).length === 1 && P3.asksFor(SNEHA).length === 0 && !P3.sendList(ROHAN, four).ok && !P3.answer360(VIKRAM, "PN-1", { competencies: { quality: { rating: 1, comment: "" } } }).ok);
check("F5", "HR adds someone, once", !P3.addToList(SNEHA, ROHAN, C, VIKRAM).ok && P3.addToList(PRIYA, ROHAN, C, VIKRAM).ok && !P3.addToList(PRIYA, ROHAN, C, VIKRAM).ok && P3.asksFor(VIKRAM).length === 1);
const ask = P3.asksFor(ANANYA)[0], ans = (r, w) => ({ competencies: { quality: { rating: r, comment: w }, ownership: { rating: null, comment: "" } } });
check("F6", "an answer: something in it, the scale, once each", !P3.answer360(ANANYA, ask.listId, {}).ok && !P3.answer360(ANANYA, ask.listId, ans(9, "")).ok && P3.answer360(ANANYA, ask.listId, ans(5, "Peerwords zebra")).ok && P3.asksFor(ANANYA).length === 0 && !P3.answer360(ANANYA, ask.listId, ans(1, "Again")).ok && !P3.answer360(ROHAN, ask.listId, ans(5, "")).ok);
P3.answer360(MEERA, ask.listId, ans(4, "Peerwords apple"));
check("F7", "while the window is open nobody learns a thing, not even how many", [PRIYA, AARAV, SNEHA].every((u) => j(P3.results360(u, ROHAN, C)) === j({ state: "open", competencies: [] })) && P3.results360(ROHAN, ROHAN, C) === null && P3.results360(KABIR, ROHAN, C) === null);
check("F8", "two answers: not enough, and nothing of them", j(P3.results360(PRIYA, ROHAN, C, "2027-02-11")) === j({ state: "few", competencies: [] }));
const store360 = () => mem.get("officeos:perf-360"), last360 = trail()[0];
check("F9", "who answered is in no answer, no time is kept with it, and the audit row names nobody", !store360().slice(store360().indexOf("\"answers\"")).match(/EMP-|\d{4}-\d{2}-\d{2}T|"by"|"at"/) && last360.kind === "perf-360-answered" && last360.actorId === null && last360.userId === null && !/EMP|PN-|PC-/.test(last360.detail) && Object.keys(raw("perf-360-responders").map).length === 2);
P3.answer360(VIKRAM, ask.listId, ans(3, "Peerwords mango"));
day("2027-02-11");
const res = P3.results360(PRIYA, ROHAN, C);
check("F10", "three answers and the window closed: the average and the comments, in the order of the alphabet", res.state === "ready" && res.answers === 3 && res.competencies[0].average === 4 && j(res.competencies[0].comments) === j(["Peerwords apple", "Peerwords mango", "Peerwords zebra"]) && res.competencies[1].average === null && res.competencies[1].comments.length === 0);
check("F11", "no read names a responder or carries an answer's id, for anyone", EVERYONE.every((u) => { const t = j([P3.results360(u, ROHAN, C), P3.status360(u), P3.compare360(u, C), RP.reportsFor(u).filter((r) => r.id === "status-360").map((r) => RP.runReport(u, r.id).rows)]); return ![ANANYA, MEERA, VIKRAM, nameOf(ANANYA), nameOf(MEERA), nameOf(VIKRAM)].some((x) => t.includes(x)) && !/"R[0-9a-f]{16}"|"by"|"at"/.test(t); }));
check("F12", "the answers are kept in the order of a random id, not of arrival", raw("perf-360").answers.every((a, i, l) => /^R[0-9a-f]{16}$/.test(a.id) && (i === 0 || l[i - 1].id.localeCompare(a.id) <= 0)));
check("F13", "HR counts lists and answers, nobody else", j(P3.status360(PRIYA).map((r) => [r.lists, r.approved, r.asked, r.answers])) === j([[1, 1, 4, 3]]) && P3.status360(SNEHA).length === 0);
check("F16", "the list says who was asked, never who answered", [PRIYA, SNEHA, ROHAN].every((u) => P3.listFor(u, ROHAN, C).people.every((p) => j(Object.keys(p)) === j(["id", "name", "as"]))), j(P3.listFor(PRIYA, ROHAN, C)?.people));
check("F14", "a closed window doesn't open again, and nothing more is answered", !P3.openWindow(PRIYA, C, { from: "2027-02-11", to: "2027-02-20" }).ok && P3.asksFor(ARJUN).length === 0 && !P3.answer360(ARJUN, ask.listId, ans(3, "Late")).ok);
check("F15", "the person reads it only once the results are out", P3.results360(ROHAN, ROHAN, C) === null && P3.compare360(ROHAN, C) === null && Boolean(P3.results360(SNEHA, ROHAN, C)));

// ---------- R: the release ----------
check("R1", "the release day is HR's, ahead and after the manager review", !ST.setReleaseDay(SNEHA, C, "2027-02-15").ok && !ST.setReleaseDay(PRIYA, C, "2027-02-01").ok && ST.setReleaseDay(PRIYA, C, "2027-02-15").ok);
check("R2", "the day before, the person has nothing, however they ask", RR.myResult(ROHAN, C, "2027-02-14") === null && RR.readResult(ROHAN, ROHAN, C, "2027-02-14") === null && RR.pastReviews(ROHAN, ROHAN, "2027-02-14").length === 0 && MR.readManagerReview(ROHAN, ROHAN, C, "2027-02-14") === null && RR.resultsNews(ROHAN, "2027-02-14").ready === 0 && !RR.acknowledgeResult(ROHAN, C, "2027-02-14").ok && !RR.disagree(ROHAN, C, "I don't agree with this", "2027-02-14").ok && RR.readResult(SNEHA, ROHAN, C, "2027-02-14") === null);
day("2027-02-15");
const mine = RR.myResult(ROHAN, C);
check("R3", "on the day: the final rating, the comments, strengths, development areas and the goals", mine.rating === 4 && mine.strengths === "Bosswords strengths" && mine.goals[0].title === "Close forty tickets" && mine.goals[0].rating === 4 && mine.competencies[0].comment === "Bosswords quality" && mine.reviewerName === nameOf(SNEHA) && RR.resultsNews(ROHAN).ready === 1);
check("R4", "never the manager's own rating, the calibration, the reason, \"ready for\" or the money", !/3\.5|4\.5|Calwords|promotion|readyFor|changed|adjust|Recwords|percent/i.test(j(mine).replace(/"scale":\[.*?\]/, "")) && MR.readManagerReview(ROHAN, ROHAN, C) === null && CA.ratingFor(ROHAN, ROHAN, C) === null && RC.recommendationFor(ROHAN, ROHAN, C) === null, j(mine).slice(0, 300));
check("R5", "nobody else's: a colleague and the next level up read nothing; the manager and HR do", [ARJUN, MEERA, KABIR, ANANYA].every((u) => RR.readResult(u, ROHAN, C) === null && RR.pastReviews(u, ROHAN).length === 0) && RR.readResult(SNEHA, ROHAN, C).rating === 4 && RR.pastReviews(PRIYA, ROHAN).length === 1 && RR.pastReviews(ROHAN, ROHAN)[0].cycleId === C);
check("R6", "HR's own result is theirs like anybody's: the final one, no board", RR.myResult(PRIYA, C).rating === 3 && RC.recommendationFor(PRIYA, PRIYA, C) === null && !rowOf(CA.calibrationBoard(PRIYA, C), PRIYA));
check("R7", "once out, the calibration can't be unlocked and the day can't move", !CA.unlockCalibration(PRIYA, C, "Too late").ok && !ST.setReleaseDay(PRIYA, C, "2027-02-20").ok && !ST.releaseNow(PRIYA, C).ok);
const cmp = P3.compare360(ROHAN, C);
check("R8", "then the person compares: their own, the 360, and the manager by name", j(cmp.rows[0]) === j({ id: "quality", name: "Quality of work", self: 4, others: 4, manager: 3 }) && cmp.rows[1].others === null && cmp.managerName === nameOf(SNEHA) && P3.results360(ROHAN, ROHAN, C).state === "ready" && P3.compare360(ARJUN, C).rows.every((r) => r.others === null));

// ---------- A ----------
check("A1", "acknowledged once, by the person", RR.acknowledgeResult(ROHAN, C).ok && RR.myResult(ROHAN, C).ackAt !== null && RR.acknowledgeResult(ROHAN, C).changed === false && RR.resultsNews(ROHAN).ready === 0 && !RR.acknowledgeResult(KABIR, C).ok);
const sent = RR.disagree(ROHAN, C, "Appealwords: the second half counts too");
check("A2", "one disagreement a cycle", !RR.disagree(ARJUN, C, "short").ok && sent.ok && sent.id === "AP-1" && !RR.disagree(ROHAN, C, "Appealwords: and another thing").ok && RR.myResult(ROHAN, C).canDisagree === false);
check("A3", "it is read by the person, HR and their manager, nobody else", [ROHAN, PRIYA, AARAV, SNEHA].every((u) => RR.getAppeal(u, "AP-1")?.note.startsWith("Appealwords")) && [KABIR, ARJUN, MEERA, ANANYA].every((u) => RR.getAppeal(u, "AP-1") === null) && [KABIR, SNEHA, ROHAN].every((u) => RR.appealsWaitingFor(u).length === 0) && HR.every((u) => RR.appealsWaitingFor(u).length === 1));
check("A4", "late after 5 working days", !RR.getAppeal(PRIYA, "AP-1", "2027-02-22")?.late && RR.getAppeal(PRIYA, "AP-1", "2027-02-24")?.late);
check("A5", "HR decides, with a reason, and another rating when it changes", !RR.decideAppeal(SNEHA, "AP-1", { decision: "change", rating: 5, reason: "Fine by me" }).ok && !RR.decideAppeal(ROHAN, "AP-1", { decision: "change", rating: 5, reason: "Fine by me" }).ok && RR.decideAppeal(PRIYA, "AP-1", { decision: "change", rating: 4, reason: "The same" }).field === "rating" && RR.decideAppeal(PRIYA, "AP-1", { decision: "keep", reason: "" }).field === "reason" && RR.decideAppeal(PRIYA, "AP-1", { decision: "change", rating: 4.5, reason: "Answerwords: you are right" }).ok && CA.finalRating(C, ROHAN) === 4.5);
check("A6", "the person is told, once they read it the bell stops; no second one", RR.myResult(ROHAN, C).rating === 4.5 && RR.myResult(ROHAN, C).appeal.reason.startsWith("Answerwords") && RR.resultsNews(ROHAN).answers === 1 && RR.seeAnswer(ROHAN, C) && RR.resultsNews(ROHAN).answers === 0 && !RR.disagree(ROHAN, C, "Appealwords: once more please").ok && !RR.decideAppeal(AARAV, "AP-1", { decision: "keep", reason: "Again" }).ok);
check("A7", "the manager's rating and the calibrated one are still on record", rowOf(CA.calibrationBoard(PRIYA, C), ROHAN).managerRating === 3.5 && rowOf(CA.calibrationBoard(PRIYA, C), ROHAN).changes.at(-1).to === 4);
RR.disagree(PRIYA, C, "Appealwords of somebody in HR");
check("A8", "somebody in HR doesn't decide their own; with no other holder free, its reviewer may", !RR.decideAppeal(PRIYA, "AP-2", { decision: "change", rating: 5, reason: "Mine" }).ok && RR.appealsWaitingFor(PRIYA).length === 0 && RR.decideAppeal(AARAV, "AP-2", { decision: "keep", reason: "Answerwords: it stands" }).ok);

// ---------- I ----------
const plan = (o = {}) => ({ reason: "Planwords: replies are late", support: "Planwords weekly pairing", days: 30, startOn: "2027-02-16", goals: [{ title: "Planwords answer in a day", measure: "Planwords nine in ten", due: "2027-03-10" }], checkpoints: ["2027-02-23", "2027-03-02"], ...o });
check("I1", "a manager for a direct report; the form", !IP.proposePlan(KABIR, ROHAN, plan()).ok && !IP.proposePlan(ROHAN, ROHAN, plan()).ok && !IP.proposePlan(PRIYA, PRIYA, plan()).ok && ["days", "goals", "checkpoints", "support", "reason", "startOn"].every((f, i) => IP.proposePlan(SNEHA, ROHAN, plan([{ days: 45 }, { goals: [] }, { checkpoints: ["2027-05-01"] }, { support: "" }, { reason: "x" }, { startOn: "2027-02-01" }][i])).field === f) && IP.proposePlan(SNEHA, ROHAN, plan()).ok && !IP.proposePlan(SNEHA, ROHAN, plan()).ok);
check("I2", "it waits for HR: the person isn't told, and nothing starts", IP.getPlan(PRIYA, "IP-1").status === "proposed" && IP.myPlans(ROHAN).length === 0 && IP.getPlan(ROHAN, "IP-1") === null && IP.plansToAcknowledge(ROHAN) === 0 && [SNEHA, KABIR, ROHAN].every((u) => !IP.decidePlan(u, "IP-1", "approve").ok) && !IP.recordCheckpoint(SNEHA, "IP-1", "C1", { note: "Before it began", result: "on-track" }, "2027-02-23").ok && HR.every((u) => IP.plansWaitingFor(u).length === 1) && IP.plansWaitingFor(SNEHA).length === 0 && IP.getPlan(PRIYA, "IP-1", "2027-02-18").late);
day("2027-02-18");
check("I3", "approved later than its first day: every date moves on", !IP.decidePlan(PRIYA, "IP-1", "decline", "").ok && IP.decidePlan(PRIYA, "IP-1", "approve").ok && (() => { const p = IP.getPlan(SNEHA, "IP-1"); return p.status === "active" && p.startOn === "2027-02-18" && p.endOn === "2027-03-19" && p.goals[0].due === "2027-03-12" && p.checkpoints[0].on === "2027-02-25"; })());
check("I4", "seen by the person, their manager and HR; by nobody else", [ROHAN, SNEHA, PRIYA, AARAV].every((u) => IP.getPlan(u, "IP-1")) && [KABIR, ARJUN, MEERA, ANANYA, VIKRAM, DIVYA].every((u) => IP.getPlan(u, "IP-1") === null && IP.plansOf(u, ROHAN).length === 0) && IP.allPlans(SNEHA) === null);
const elsewhere = () => EVERYONE.filter((u) => u !== ROHAN).map((u) => j([SD.myMore(u, "Planwords"), DI.directoryRows ? DI.directoryRows(u) : Object.values(DI).filter((f) => typeof f === "function" && f.length === 1).map((f) => { try { return f(u); } catch { return null; } }), RM.remindersFor(u)])).join("") + j(SD.myMore(ROHAN, "Planwords")) + Object.values(CL).filter((f) => typeof f === "function").map((f) => { try { return j(f(PRIYA, "2027-02-01", "2027-03-31")); } catch { return ""; } }).join("");
check("I5", "in no search, directory, calendar or reminder", !/Planwords|IP-1/.test(elsewhere()));
check("I6", "the person acknowledges it and may add a note", IP.plansToAcknowledge(ROHAN) === 1 && !IP.acknowledgePlan(SNEHA, "IP-1").ok && IP.acknowledgePlan(ROHAN, "IP-1").ok && IP.plansToAcknowledge(ROHAN) === 0 && IP.notePlan(ROHAN, "IP-1", "Planwords my side").ok && !IP.notePlan(SNEHA, "IP-1", "Not mine").ok && IP.getPlan(SNEHA, "IP-1").personNote === "Planwords my side");
check("I7", "the manager records a checkpoint on its day, not before; HR doesn't in their place", !IP.recordCheckpoint(SNEHA, "IP-1", "C1", { note: "Too early", result: "on-track" }).ok && !IP.recordCheckpoint(PRIYA, "IP-1", "C1", { note: "HR here", result: "on-track" }, "2027-02-25").ok && !IP.recordCheckpoint(SNEHA, "IP-1", "C1", { note: "Planwords better", result: "" }, "2027-02-25").ok && IP.recordCheckpoint(SNEHA, "IP-1", "C1", { note: "Planwords better", result: "on-track" }, "2027-02-25").ok && IP.getPlan(ROHAN, "IP-1").checkpoints[0].note === "Planwords better");
check("I8", "HR records how it ended, with a reason, and it closes", !IP.closePlan(SNEHA, "IP-1", { result: "successful", reason: "Well done" }).ok && IP.closePlan(PRIYA, "IP-1", { result: "successful", reason: "" }).field === "reason" && IP.closePlan(PRIYA, "IP-1", { result: "successful", reason: "Planwords reached" }).ok && IP.getPlan(ROHAN, "IP-1")?.status === "closed" && !IP.notePlan(ROHAN, "IP-1", "After it").ok);
check("I9", "HR starting one is its approval; a declined or withdrawn one is never the person's", IP.proposePlan(PRIYA, MEERA, plan({ startOn: "2027-02-19" })).ok && IP.getPlan(MEERA, "IP-2").status === "active" && IP.proposePlan(SNEHA, ROHAN, plan({ startOn: "2027-02-19" })).ok && IP.decidePlan(AARAV, "IP-3", "decline", "Planwords not now").ok && IP.getPlan(ROHAN, "IP-3") === null && IP.getPlan(SNEHA, "IP-3").decision === "Planwords not now" && IP.proposePlan(SNEHA, ROHAN, plan({ startOn: "2027-02-19" })).ok && !IP.withdrawPlan(PRIYA, "IP-4").ok && IP.withdrawPlan(SNEHA, "IP-4").ok && IP.getPlan(ROHAN, "IP-4") === null);
IP.proposePlan(AARAV, PRIYA, plan({ startOn: "2027-02-19" }));
check("I10", "a plan about somebody in HR: theirs as the person, never through HR's lists", IP.allPlans(PRIYA).every((p) => p.userId !== PRIYA) && IP.getPlan(PRIYA, "IP-5")?.own && !IP.closePlan(PRIYA, "IP-5", { result: "successful", reason: "Mine" }).ok && IP.planCounts(PRIYA).reduce((n, r) => n + r.count, 0) === 4 && IP.planCounts(AARAV).reduce((n, r) => n + r.count, 0) === 5);

// ---------- T ----------
const run = (who, id) => RP.runReport(who, id);
const five = ["rating-distribution", "review-completion", "status-360", "appeals", "improvement-plans"];
check("T1", "HR runs the five; a manager the completion only; an employee none", five.every((id) => run(PRIYA, id).ok && !run(ROHAN, id).ok) && j(five.filter((id) => run(KABIR, id).ok)) === j(["review-completion"]));
const texts = five.map((id) => j(run(PRIYA, id).rows) + RP.reportCsv(PRIYA, id).text).join("");
check("T2", "no person's name or id, and no word of a review, an answer, an appeal or a plan", !S.getAllUsers().some((u) => texts.includes(u.name) || texts.includes(u.id)) && !/words/i.test(texts), texts.slice(0, 200));
const dist = run(PRIYA, "rating-distribution").rows;
check("T3", "the distribution: the final ratings by department, HR's own left out", dist.reduce((n, r) => n + r.people, 0) === 4 && dist.find((r) => r.department === S.getAllDepartments().find((d) => d.code === "ENG").name)?.r5 === 2 && run(AARAV, "rating-distribution").rows.reduce((n, r) => n + r.people, 0) === 5, j(dist));
const comp = run(KABIR, "review-completion").rows;
check("T4", "a manager: their team and the teams below as totals", comp[0].who === "Your team" && comp.some((r) => r.who === `Team of ${nameOf(SNEHA)}` && r.people === 1 && r.submitted === 1) && !j(comp).includes(nameOf(ROHAN)), j(comp));
check("T5", "appeals and plans: numbers by state", j(run(PRIYA, "appeals").rows.map((r) => [r.total, r.waiting, r.kept, r.changed])) === j([[2, 0, 1, 1]]) && run(PRIYA, "improvement-plans").rows.reduce((n, r) => n + r.count, 0) === 4, j(run(PRIYA, "appeals").rows));

// ---------- G ----------
check("G1", "the count of my own open 1:1 actions, nobody else's", (() => {
  const o = OO.planOneOnOne(SNEHA, { withId: ROHAN, on: "2027-02-18" }, "2027-02-18");
  OO.addAction(SNEHA, o.id, { title: "Actionwords one", ownerId: ROHAN, due: "2027-02-17" }); OO.addAction(SNEHA, o.id, { title: "Actionwords two", ownerId: ROHAN }); OO.addAction(SNEHA, o.id, { title: "Actionwords three", ownerId: SNEHA });
  OO.setActionDone(ROHAN, o.id, "T2", true);
  return j(OO.openActionsOf(ROHAN, "2027-02-18")) === j({ open: 1, overdue: 1 }) && j(OO.openActionsOf(SNEHA, "2027-02-18")) === j({ open: 1, overdue: 0 }) && [PRIYA, AARAV, ARJUN, DIVYA].every((u) => OO.openActionsOf(u).open === 0);
})());
day("2026-12-14");
const g3 = GO.createGoal(MEERA, gf({ title: "Meera's new goal", weight: 20 }));
GO.sendGoal(MEERA, g3.id);
const stored = () => raw("perf-goals").list.find((g) => g.id === g3.id);
const withManager = GO.mayDecideGoal(KABIR, stored());
// nobody further up can decide: the goal goes to HR
AP.setPeopleManager(PRIYA, AARAV, false);
day("2026-12-21");
check("G2", "a goal that has moved up to HR: HR decides, the manager it left no longer", withManager && GO.goalRoute(stored()).escalated && GO.goalRoute(stored()).approverId === null && !GO.mayDecideGoal(KABIR, stored()) && !GO.decideGoal(KABIR, g3.id, "approve").ok && !GO.goalsWaitingFor(KABIR).some((g) => g.id === g3.id) && GO.goalsWaitingFor(PRIYA).some((g) => g.id === g3.id), j(GO.goalRoute(stored())));
AP.setPeopleManager(PRIYA, AARAV, true);
check("G3", "moved to the next manager up: both may decide", GO.goalRoute(stored()).approverId === AARAV && GO.mayDecideGoal(KABIR, stored()) && GO.mayDecideGoal(AARAV, stored()) && !GO.mayDecideGoal(SNEHA, stored()) && GO.decideGoal(PRIYA, g3.id, "approve").ok === false, j(GO.goalRoute(stored())));
day("2027-02-18");

// ---------- W ----------
const readAll = () => {
  for (const u of [...EVERYONE, DIVYA]) {
    MR.reviewsToWrite(u); MR.reviewersFor(u, C); CA.calibrationBoard(u, C); CA.teamTotals(u, C); CA.calibrationHistory(u, C); RR.resultsNews(u); RR.appealsWaitingFor(u); RR.appealCounts(u); P3.my360(u); P3.asksFor(u); P3.listsWaitingFor(u); P3.status360(u); P3.compare360(u, C);
    IP.myPlans(u); IP.allPlans(u); IP.plansWaitingFor(u); IP.planCounts(u); RC.recommendationsIn(u, C); RC.recommendationsWaiting(u); OO.openActionsOf(u);
    for (const p of EVERYONE) { MR.reviewSheet(u, p, C); MR.readManagerReview(u, p, C); CA.ratingFor(u, p, C); RR.readResult(u, p, C); RR.pastReviews(u, p); P3.results360(u, p, C); P3.listFor(u, p, C); IP.plansOf(u, p); RC.recommendationFor(u, p, C); }
    for (const r of RP.reportsFor(u)) RP.runReport(u, r.id);
  }
};
readAll();
const snap = snapshot();
readAll();
check("W1", "reads write nothing", snapshot() === snap, (() => { const was = new Map(JSON.parse(snap)); return [...mem.entries()].filter(([k, v]) => was.get(k) !== v).map(([k]) => k).join(" "); })());
const all = j(trail());
check("W2", "the audit trail has the rows and none of the words or ratings", KINDS.every((k) => k === "perf-released" || all.includes(k)) && !/words/i.test(all) && !/"detail":"[^"]*\b[1-5]\.5\b/.test(all), KINDS.filter((k) => !all.includes(k)).join());
check("W3", "a row about a rating, a plan, a 360, an appeal or a recommendation never hangs on a person's profile", trail().filter((e) => e.userId !== null).every((e) => e.kind === "perf-self-review-opened"));
check("W4", "an inactive person reads and writes nothing", MR.readManagerReview(DIVYA, ROHAN, C) === null && RR.myResult(DIVYA, C) === null && P3.asksFor(DIVYA).length === 0 && IP.getPlan(DIVYA, "IP-1") === null && RC.recommendationFor(DIVYA, ROHAN, C) === null && !IP.proposePlan(PRIYA, DIVYA, plan({ startOn: "2027-02-19" })).ok);
check("W5", "the seven new keys, each version 1", (() => { const keys = [...mem.keys()].filter((k) => /perf-(manager-reviews|calibration|releases|360|plans|recommendations)/.test(k)).sort(); return j(keys) === j(["officeos:perf-360", "officeos:perf-360-responders", "officeos:perf-calibration", "officeos:perf-manager-reviews", "officeos:perf-plans", "officeos:perf-recommendations", "officeos:perf-releases"]) && keys.every((k) => JSON.parse(mem.get(k)).version === 1); })(), j([...mem.keys()].filter((k) => /perf-/.test(k))));
check("W6", "closed: everything in the cycle can only be read", CY.closeCycle(PRIYA, C).ok && !ST.setCalibrationDates(PRIYA, C, { from: "2027-02-20", to: "2027-02-21" }).ok && !RC.saveRecommendation(SNEHA, ARJUN, C, rec()).ok && !RR.acknowledgeResult(ARJUN, C).ok && !RR.disagree(ARJUN, C, "Appealwords too late now").ok && !P3.openWindow(PRIYA, C, { from: "2027-02-20", to: "2027-02-25" }).ok && RR.myResult(ROHAN, C).rating === 4.5 && RR.pastReviews(ROHAN, ROHAN).length === 1);

// the next cycle: another reviewer, an early release
const next = CY.saveCycle(PRIYA, base({ name: "April to September 2027", start: "2027-04-01", end: "2027-09-30", step: 1, phases: phases(["2027-04-01", "2027-04-20"], ["2027-07-01", "2027-07-10"], ["2027-07-12", "2027-07-20"], ["2027-07-28", "2027-07-30"]) }));
CY.openCycle(PRIYA, next.id);
day("2027-07-13");
check("M15", "the manager of the cycle before doesn't review somebody who has moved on", MR.reviewerOf(CY.getCycle(next.id), ARJUN) === KABIR && !MR.saveManagerReview(SNEHA, ARJUN, next.id, answers({ goals: {}, overall: 3 })).ok && MR.reviewSheet(SNEHA, ARJUN, next.id) === null && !MR.reviewsToWrite(SNEHA).some((r) => r.userId === ARJUN) && MR.submitManagerReview(KABIR, ARJUN, next.id, answers({ goals: {}, overall: 3 })).ok && MR.readManagerReview(SNEHA, ARJUN, next.id) === null);
day("2027-07-21");
ST.setCalibrationDates(PRIYA, next.id, { from: "2027-07-21", to: "2027-07-25" });
check("R9", "a release before the lock is refused, and a day that comes unlocked shows nothing", !ST.releaseNow(PRIYA, next.id).ok && ST.setReleaseDay(PRIYA, next.id, "2027-07-22").ok && RR.myResult(ARJUN, next.id, "2027-07-23") === null);
check("R10", "HR releases early, once locked", CA.lockCalibration(PRIYA, next.id).ok && RR.myResult(ARJUN, next.id) === null && !ST.releaseNow(SNEHA, next.id).ok && ST.releaseNow(PRIYA, next.id).ok && RR.myResult(ARJUN, next.id).rating === 3 && trail()[0].kind === "perf-released");
check("R11", "past reviews: the manager of each time reads theirs, the new one not the old one's", j(RR.pastReviews(ARJUN, ARJUN).map((r) => r.cycleId)) === j([next.id, C]) && j(RR.pastReviews(SNEHA, ARJUN).map((r) => r.cycleId)) === j([C]) && j(RR.pastReviews(KABIR, ARJUN).map((r) => r.cycleId)) === j([next.id]));
check("R12", "the reviews a manager gave: their own, after the release only; the next level up and a colleague have none of them", RR.reviewsGiven(SNEHA, "2027-02-14").length === 0 && RR.reviewsGiven(SNEHA).some((r) => r.userId === ROHAN && r.cycleId === C) && RR.reviewsGiven(SNEHA).every((r) => r.userId !== SNEHA) && !RR.reviewsGiven(KABIR).some((r) => r.cycleId === C && [ROHAN, ARJUN].includes(r.userId)) && RR.reviewsGiven(ROHAN).length === 0, j(RR.reviewsGiven(SNEHA)));
check("R13", "a cycle's appeals: HR's list, never their own in it; nobody else has one", RR.appealsIn(PRIYA, C).length >= 1 && RR.appealsIn(PRIYA, C).every((a) => a.userId !== PRIYA) && [SNEHA, KABIR, ROHAN, ARJUN].every((u) => RR.appealsIn(u, C).length === 0), j(RR.appealsIn(PRIYA, C)));
check("W7", "no stored person is rewritten by any of it (the recorded move of Arjun aside)", (() => { const a = JSON.parse(usersAtStart), b = S.getAllUsers(); return a.every((u) => { const n = b.find((x) => x.id === u.id); return j({ ...n, reportingManagerId: 0, reportingManager: 0 }) === j({ ...u, reportingManagerId: 0, reportingManager: 0 }); }); })(), j(JSON.parse(usersAtStart).map((u) => { const n = S.getUser(u.id); return Object.keys({ ...n, ...u }).filter((k) => j(n[k]) !== j(u[k])).map((k) => [u.id, k, u[k], n[k]]); }).flat()));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);