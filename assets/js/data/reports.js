// data/reports.js (CD1, 2026-12-11): the reports engine (docs/calendar-directory-reports.md). Pure functions over the existing stores; nothing is
// stored per run. The Admin's report catalog (AD1, data/report-catalog.js) lists these definitions and can turn one off, mark one recommended or
// rename a group's label (data/report-settings.js); it can't change who runs a report or over whom.
//
// A report definition:
//   { id, title, group ("People" | "Attendance" | "Leave" | "Money" | "Documents"), permission (an existing permission), alsoForReports (a manager
//     may run it for their direct reports), alsoForOpenings (RC1: a hiring manager may run it for the openings they asked for), about (one sentence),
//     columns [{ key, label, type: "text" | "number" | "date" | "money" | "minutes", tone? "good" | "warn" | "bad" (PM1) }],
//     filters [{ key, label, type: "date" | "select", options? [{ value, label }] }],
//     run(filters, viewer, scope) -> rows }       scope: null = everyone, else a Set of the user ids the viewer may see (their direct reports)
// WHO MAY RUN A REPORT AND OVER WHOM (scopeFor): a person holding the report's permission runs it over everyone it covers (HR: the people
// reports; Finance: the money reports); a person who only has direct reports runs the reports marked alsoForReports over those reports and
// nobody else; anyone else does not see the report listed and runReport refuses it. Money and document reports have no team form.
// Rows are plain objects keyed by the columns' keys; the CSV (reportCsv) writes the columns in the definition's order.
//
// Saved filters: "officeos:report-filters:<userId>" { version: 1, byReport: { "<reportId>": { <filter key>: "<value>" } } } (one box per person).
//
//   REPORT_GROUPS  reportsFor(viewerId) -> [{ id, title, group, about, columns, filters, scope: "everyone" | "your team" }]
//   runReport(viewerId, id, filters) -> { ok, id, title, columns, rows, scope, filters } | { ok: false, error }
//   reportCsv(viewerId, id, filters, columns?) -> { ok, name, count, text } and an audit row "report-exported" (AD1)   savedFilters(userId, id)   saveFilters(userId, id, filters)   clearSavedFilters(userId, id)
import { localDayOf } from "./day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { load, save } from "../core/storage.js";
import { getAllUsers, getUser, getAllDepartments, joiningDate, leavingDate } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { directReportsOf } from "./reporting.js";
import { officeOf } from "./offices-store.js";
import { isValidDate, dayNumber } from "./holidays.js";
import { todayLocal, localDay } from "./approvers.js";
import { rangeFor } from "./attendance-store.js";
import { leaveAccount } from "./leave-policy.js";
import { overtimeForRange } from "./overtime.js";
import { allExpenses } from "./expenses-store.js";
import { CATEGORIES } from "./expenses.js";
import { allTrips, claimedAgainst, estimateOf } from "./travel.js";
import { budgetFlagFor } from "./budgets.js";
import { allFunds, balanceOf, lowMarkOf, fundScopeWords } from "./petty-cash.js";
import { issuedLetters, letterPerson } from "./letters.js";   // RC1: letterPerson
import { openingScope, hiringFunnel, timeToHire, sourceQuality, offerAcceptance, openPositions } from "./rec-reports.js";
import { allCompanyDocuments, acknowledgementsOf } from "./company-documents.js";   // OX1
import { officeNow } from "./shift-engine.js";
import { queueTickets, HELPDESK_CATEGORIES } from "./helpdesk.js";   // HD1
import { assignmentRows } from "./learning.js";
import { goalCounts } from "./perf-goals.js";   // PM1
import { allCycles, openCycles, participantsOf } from "./perf-cycles.js";
import { selfReviewCounts } from "./self-reviews.js";
import { oneOnOneCounts } from "./one-on-ones.js";
import { completionOf } from "./manager-reviews.js";   // PM2
import { ratingCounts, teamTotals } from "./calibration.js";
import { status360 } from "./peer-360.js";
import { appealCounts } from "./review-results.js";
import { planCounts, PLAN_STATUS } from "./improvement-plans.js";
import { allJobChanges, changeWords } from "./employment-history.js";
import { participationByDepartment, resultRows } from "./surveys.js";   // EN1
import { paymentMonths, paymentCounts, PAY_STATE } from "./payroll-payments.js";   // PY2
import { payBox } from "./pay-payment-store.js";
import { settlementCounts, SETTLEMENT_STATUS } from "./settlements.js";
import { arrearsCounts } from "./pay-arrears.js";
import { monthWords } from "./pay-inputs-store.js";
import { toCsv } from "./csv.js";
import { catalogSettings, isDisabled } from "./report-settings.js";   // AD1
import { logEvent } from "./audit-trail.js";
import { FT1_DEFS, FT1_GROUPS } from "./reports-ft1.js";   // FT1: a report for every module (data/reports-ft1.js REPORT_COVERAGE)
import { PL1_DEFS } from "./reports-pl1.js";   // PL1: the Policy Library's two reports
import { RT4B_DEFS } from "./reports-rt4b.js";   // RT4b: the reports that close the last coverage exceptions

export const REPORT_GROUPS = ["People", "Attendance", "Leave", "Money", "Documents", ...FT1_GROUPS];
export const MAX_RANGE_DAYS = 366;
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const monthStart = (d) => `${d.slice(0, 7)}-01`;
const col = (key, label, type = "text") => ({ key, label, type });
const dateFilters = [{ key: "from", label: "From", type: "date" }, { key: "to", label: "To", type: "date" }];
const deptFilter = () => ({ key: "department", label: "Department", type: "select", options: [{ value: "", label: "All departments" }, ...getAllDepartments().map((d) => ({ value: d.code, label: d.name }))] });
const deptName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? code ?? "";
const withDept = (r) => ({ ...r, department: deptName(r.department) });   // RC1
const inScope = (scope, id) => scope === null || scope.has(id);
// the people a report is about: active, in scope, optionally one department
const people = (scope, f) => getAllUsers().filter((u) => u.status !== "inactive" && inScope(scope, u.id) && (!f.department || u.department === f.department))
  .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));

const DEFS = [
  { id: "headcount", title: "Headcount", group: "People", permission: "users:view", about: "Active people by department, office and employment type.",
    columns: [col("by", "By"), col("value", "Value"), col("count", "People", "number")], filters: [],
    run: () => {
      const list = getAllUsers().filter((u) => u.status !== "inactive");
      const tally = (by, name) => { const m = new Map(); for (const u of list) { const k = name(u) || "Not set"; m.set(k, (m.get(k) ?? 0) + 1); } return [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([value, count]) => ({ by, value, count })); };
      return [...tally("Department", (u) => deptName(u.department)), ...tally("Office", (u) => officeOf(u.id)?.name ?? u.location), ...tally("Employment type", (u) => u.employmentType)];
    } },
  { id: "joiners-leavers", title: "Joiners and leavers", group: "People", permission: "users:view", about: "Who joined and who left in a period.",
    columns: [col("person", "Person"), col("department", "Department"), col("event", "Event"), col("date", "Date", "date")], filters: dateFilters,
    run: (f) => {
      const rows = [];
      for (const u of getAllUsers()) {
        const joined = joiningDate(u.dateOfJoining), left = leavingDate(u);
        if (joined && joined >= f.from && joined <= f.to) rows.push({ person: u.name, department: deptName(u.department), event: "Joined", date: joined });
        if (left && left >= f.from && left <= f.to) rows.push({ person: u.name, department: deptName(u.department), event: "Left", date: left });
      }
      return rows.sort((a, b) => a.date.localeCompare(b.date) || a.person.localeCompare(b.person));
    } },
  { id: "attendance-summary", title: "Attendance summary", group: "Attendance", permission: "attendance:view-all", alsoForReports: true, about: "Days present, late, half days, absences and leave per person.",
    columns: [col("person", "Person"), col("department", "Department"), col("present", "Present", "number"), col("late", "Late", "number"), col("halfDay", "Half days", "number"), col("absent", "Absent", "number"), col("onLeave", "On leave", "number")],
    filters: [...dateFilters, deptFilter()],
    run: (f, v, scope) => people(scope, f).map((u) => {
      const days = rangeFor(u.id, f.from, f.to);
      if (!days) return null;
      const n = (...s) => days.filter((d) => s.includes(d.status)).length;
      return { person: u.name, department: deptName(u.department), present: n("present", "late", "half-day"), late: n("late"), halfDay: n("half-day"), absent: n("absent"), onLeave: n("on-leave") };
    }).filter(Boolean) },
  { id: "overtime", title: "Overtime by person", group: "Attendance", permission: "attendance:view-all", alsoForReports: true, about: "Overtime worked and the part approved, by the region rules of each person's office.",
    columns: [col("person", "Person"), col("department", "Department"), col("days", "Days with overtime", "number"), col("overtimeMin", "Overtime", "minutes"), col("approvedMin", "Approved", "minutes")],
    filters: [...dateFilters, deptFilter()],
    run: (f, v, scope) => people(scope, f).map((u) => {
      const days = overtimeForRange(u.id, f.from, f.to) ?? [];
      return { person: u.name, department: deptName(u.department), days: days.filter((d) => d.overtimeMin > 0).length, overtimeMin: days.reduce((s, d) => s + d.overtimeMin, 0), approvedMin: days.reduce((s, d) => s + d.approvedMin, 0) };
    }) },
  { id: "leave-balances", title: "Leave balances", group: "Leave", permission: "leave:approve", alsoForReports: true, about: "Leave left today, by type.",
    columns: [col("person", "Person"), col("department", "Department"), col("casual", "Casual left", "number"), col("sick", "Sick left", "number"), col("earned", "Earned left", "number"), col("lop", "Loss of pay days", "number")],
    filters: [deptFilter()],
    run: (f, v, scope) => people(scope, f).map((u) => {
      const a = leaveAccount(u.id, todayLocal());
      if (!a) return null;
      return { person: u.name, department: deptName(u.department), casual: a.types.casual.left ?? 0, sick: a.types.sick.left ?? 0, earned: a.types.earned.left ?? 0, lop: a.lop };
    }).filter(Boolean) },
  { id: "expenses-by-category", title: "Expenses by category and department", group: "Money", permission: "expenses:view", about: "Approved and paid claims in a period.",
    columns: [col("department", "Department"), col("category", "Category"), col("claims", "Claims", "number"), col("amount", "Amount", "money")], filters: dateFilters,
    run: (f) => {
      const m = new Map();
      for (const c of allExpenses()) {
        if (!["approved", "paid"].includes(c.status) || c.date < f.from || c.date > f.to) continue;
        const dept = deptName(getUser(c.userId)?.department) || "Not set", cat = CATEGORIES[c.category]?.label ?? c.category;
        const k = `${dept}|${cat}`, row = m.get(k) ?? { department: dept, category: cat, claims: 0, amount: 0 };
        row.claims += 1; row.amount += c.amount; m.set(k, row);
      }
      return [...m.values()].sort((a, b) => a.department.localeCompare(b.department) || a.category.localeCompare(b.category));
    } },
  { id: "trips-over", title: "Trips over estimate and over budget", group: "Money", permission: "advances:manage", about: "Approved trips that start in the period and went over their estimate or their department's budget.",
    columns: [col("trip", "Trip"), col("person", "Person"), col("destination", "To"), col("start", "Starts", "date"), col("estimate", "Estimate", "money"), col("claimed", "Claimed", "money"), col("flags", "Flags")], filters: dateFilters,
    run: (f) => {
      const rows = [];
      for (const t of allTrips()) {
        if (!["approved", "closed"].includes(t.status) || t.start < f.from || t.start > f.to) continue;
        const a = claimedAgainst(t), b = budgetFlagFor("trip", t.id);
        const flags = [a.over && "Over estimate", b && "Over budget"].filter(Boolean);
        if (flags.length) rows.push({ trip: t.id, person: getUser(t.userId)?.name ?? t.userId, destination: t.to, start: t.start, estimate: estimateOf(t), claimed: a.claimed, flags: flags.join(", ") });
      }
      return rows.sort((a, b) => a.start.localeCompare(b.start) || a.trip.localeCompare(b.trip));
    } },
  { id: "petty-cash-funds", title: "Petty cash by fund", group: "Money", permission: "pettycash:view", about: "Each fund's float and balance now.",
    columns: [col("fund", "Fund"), col("scope", "Covers"), col("float", "Float", "money"), col("balance", "Balance", "money"), col("low", "Low")], filters: [],
    run: () => allFunds().filter((x) => x.active).map((x) => ({ fund: x.name, scope: fundScopeWords(x), float: x.float, balance: balanceOf(x.id), low: balanceOf(x.id) <= lowMarkOf(x) ? "Low" : "" })).sort((a, b) => a.fund.localeCompare(b.fund)) },
  { id: "letters-issued", title: "Letters issued", group: "Documents", permission: "letters:issue", about: "Letters issued in a period.",
    columns: [col("number", "Number"), col("person", "Person"), col("template", "Letter"), col("issuedBy", "Issued by"), col("date", "Issued on", "date"), col("status", "Status")], filters: dateFilters,
    run: (f, v) => (issuedLetters(v.id) ?? []).map((l) => ({ number: l.number, person: l.candidateId ? `Candidate ${l.candidateId}` : letterPerson(l), template: l.templateName, issuedBy: getUser(l.issuedBy)?.name ?? l.issuedBy, date: localDayOf(l.issuedAt), status: l.voidedAt ? "Voided" : "Issued" }))
      .filter((r) => r.date >= f.from && r.date <= f.to).sort((a, b) => a.date.localeCompare(b.date) || a.number.localeCompare(b.number)) },
  { id: "policy-acknowledgements", title: "Company document acknowledgements", group: "Documents", permission: "documents:manage", about: "Who has and who has not acknowledged the current version of each company document (Documents page) that asks for it. The Policy Library's own is Policy Library acknowledgement status.",   // OX1; RT4a: the title (the id is kept)
    columns: [col("document", "Document"), col("version", "Version", "number"), col("person", "Person"), col("department", "Department"), col("status", "Status"), col("date", "Acknowledged on", "date")],
    filters: [{ key: "status", label: "Status", type: "select", options: [{ value: "", label: "Everyone" }, { value: "waiting", label: "Not yet" }, { value: "done", label: "Acknowledged" }] }, deptFilter()],
    run: (f, v) => (allCompanyDocuments(v.id) ?? []).filter((d) => d.ackRequired && !d.archived && d.current).sort((a, b) => a.title.localeCompare(b.title)).flatMap((d) => {
      const a = acknowledgementsOf(v.id, d.id);
      return a.people.filter((p) => !f.status || (f.status === "done") === Boolean(p.at)).filter((p) => !f.department || getUser(p.id)?.department === f.department)
        .map((p) => ({ document: d.title, version: a.version, person: p.name, department: deptName(getUser(p.id)?.department), status: p.at ? "Acknowledged" : "Not yet", date: p.at ? officeNow(Date.parse(p.at)).date : "" }));
    }) },
  { id: "helpdesk-summary", title: "Helpdesk summary", group: "People", permission: "helpdesk:manage", about: "Tickets by category: how many, how long to resolve, overdue and satisfaction. Grievances only for those who may see them.",   // HD1
    columns: [col("category", "Category"), col("total", "Tickets", "number"), col("open", "Open", "number"), col("overdue", "Overdue", "number"), col("resolved", "Resolved", "number"), col("days", "Days to resolve", "number"), col("rating", "Satisfaction", "number"), col("ratings", "Ratings", "number")],
    filters: [],
    run: (f, v) => {
      const all = queueTickets(v.id) ?? [];
      const round = (n) => Math.round(n * 10) / 10;
      return HELPDESK_CATEGORIES.map((category) => {
        const list = all.filter((t) => t.category === category), done = list.filter((t) => t.resolvedOn), rated = list.filter((t) => t.rating);
        if (!list.length) return null;
        return { category, total: list.length, open: list.filter((t) => ["open", "in-progress", "waiting"].includes(t.status)).length, overdue: list.filter((t) => t.overdue).length, resolved: done.length,
          days: done.length ? round(done.reduce((n, t) => n + dayNumber(t.resolvedOn) - dayNumber(t.createdOn), 0) / done.length) : "", rating: rated.length ? round(rated.reduce((n, t) => n + t.rating.score, 0) / rated.length) : "", ratings: rated.length };
      }).filter(Boolean);
    } },
  { id: "training-status", title: "Training status", group: "People", permission: "learning:manage", alsoForReports: true, about: "Courses assigned, done and overdue, by course and department.",   // HD1
    columns: [col("course", "Course"), col("department", "Department"), col("assigned", "Assigned", "number"), col("done", "Done", "number"), col("overdue", "Overdue", "number")],
    filters: [deptFilter()],
    run: (f, v, scope) => {
      const m = new Map();
      for (const r of assignmentRows(scope)) {
        if (f.department && r.department !== f.department) continue;
        const k = `${r.title}|${r.department}`;
        const row = m.get(k) ?? { course: r.title, department: deptName(r.department), assigned: 0, done: 0, overdue: 0 };
        row.assigned += 1;
        if (r.state === "done") row.done += 1;
        if (r.overdue) row.overdue += 1;
        m.set(k, row);
      }
      return [...m.values()].sort((a, b) => a.course.localeCompare(b.course) || a.department.localeCompare(b.department));
    } },
  // PM1: counts only: no goal's words, no self-review's content, nothing from inside a 1:1. `tone` on a column: the dot the page draws beside it.
  { id: "goal-progress", title: "Goal progress by team", group: "People", permission: "performance:manage", alsoForReports: true, about: "Each person's goals in their open cycle: how many are on track, at risk or behind. Counts only.",
    columns: [col("team", "Team of"), col("person", "Person"), col("department", "Department"), col("goals", "Goals", "number"), { ...col("onTrack", "On track", "number"), tone: "good" }, { ...col("atRisk", "At risk", "number"), tone: "warn" }, { ...col("behind", "Behind", "number"), tone: "bad" }, col("waiting", "Not approved yet", "number"), col("completed", "Completed", "number")],
    filters: [deptFilter()],
    run: (f, v, scope) => goalCounts(scope).filter((r) => !f.department || r.department === f.department)
      .map((r) => ({ team: r.managerId ? getUser(r.managerId)?.name ?? "" : "", person: getUser(r.userId)?.name ?? r.userId, department: deptName(r.department), goals: r.goals, onTrack: r.onTrack, atRisk: r.atRisk, behind: r.behind, waiting: r.waiting, completed: r.completed }))
      .sort((a, b) => a.team.localeCompare(b.team) || a.person.localeCompare(b.person)) },
  { id: "self-review-completion", title: "Self-review completion", group: "People", permission: "performance:manage", about: "How many self-reviews are submitted, in each open cycle, by department. Counts only.",
    columns: [col("cycle", "Cycle"), col("department", "Department"), col("people", "People", "number"), { ...col("submitted", "Submitted", "number"), tone: "good" }, { ...col("draft", "Draft", "number"), tone: "warn" }, { ...col("none", "Not started", "number"), tone: "bad" }],
    filters: [deptFilter()],
    run: (f, v) => (allCycles(v.id) ?? []).filter((c) => c.status === "open").flatMap((c) => {
      const m = new Map();
      for (const r of selfReviewCounts(c.id)) {
        if (f.department && r.department !== f.department) continue;
        const row = m.get(r.department) ?? { cycle: c.name, department: deptName(r.department), people: 0, submitted: 0, draft: 0, none: 0 };
        row.people += 1; row[r.status] += 1; m.set(r.department, row);
      }
      return [...m.values()].sort((a, b) => a.department.localeCompare(b.department));
    }) },
  { id: "oneonone-cadence", title: "1:1 cadence", group: "People", permission: "performance:manage", alsoForReports: true, about: "1:1s held in a period and the ones that are due. For HR, counts by department; for a manager, their own team.",
    columns: [col("who", "Person or department"), col("people", "People", "number"), col("planned", "With a cadence", "number"), { ...col("held", "1:1s held", "number"), tone: "good" }, { ...col("late", "1:1s due", "number"), tone: "bad" }],
    filters: [...dateFilters],
    run: (f, v, scope) => {
      const m = new Map();
      for (const r of oneOnOneCounts(scope, f.from, f.to)) {
        const who = scope ? getUser(r.userId)?.name ?? r.userId : deptName(r.department), row = m.get(scope ? r.userId : who) ?? { who, people: 0, planned: 0, held: 0, late: 0 };
        row.people += 1; row.planned += r.cadence ? 1 : 0; row.held += r.held; row.late += r.late ? 1 : 0; m.set(scope ? r.userId : who, row);
      }
      return [...m.values()].sort((a, b) => a.who.localeCompare(b.who));
    } },
  // PM2: numbers only: no name of a reviewed person, no word, no answer (docs/performance-2.md). Nothing of the viewer's own is counted.
  { id: "rating-distribution", title: "Rating distribution", group: "People", permission: "performance:manage", about: "Final ratings in each cycle, from calibration on: how many people per rating and department. No names.",
    columns: [col("cycle", "Cycle"), col("department", "Department"), col("people", "People", "number"), ...[1, 2, 3, 4, 5].map((n) => col(`r${n}`, `Rated ${n}`, "number"))],
    filters: [deptFilter()],
    run: (f, v) => (allCycles(v.id) ?? []).flatMap((c) => {
      const m = new Map();
      for (const r of ratingCounts(v.id, c.id)) {
        if (f.department && r.department !== f.department) continue;
        const row = m.get(r.department) ?? { cycle: c.name, department: deptName(r.department), people: 0, r1: 0, r2: 0, r3: 0, r4: 0, r5: 0 };
        row.people += 1; row[`r${r.bucket}`] += 1; m.set(r.department, row);
      }
      return [...m.values()].sort((a, b) => a.department.localeCompare(b.department));
    }) },
  { id: "review-completion", title: "Review completion", group: "People", permission: "performance:manage", alsoForReports: true, about: "Manager reviews submitted in each open cycle. For HR by department; for a manager their own team, and the teams below it as totals. Counts only.",
    columns: [col("cycle", "Cycle"), col("who", "Department or team"), col("people", "People", "number"), { ...col("submitted", "Submitted", "number"), tone: "good" }, { ...col("left", "Not submitted", "number"), tone: "warn" }],
    filters: [],
    run: (f, v, scope) => openCycles().flatMap((c) => {
      const row = (who, n) => ({ cycle: c.name, who, people: n.people, submitted: n.submitted, left: n.people - n.submitted });
      if (scope) return [row("Your team", completionOf(c.id, [...scope])), ...teamTotals(v.id, c.id).map((t) => row(`Team of ${t.leadName}`, t))].filter((r) => r.people);
      const list = participantsOf(c).filter((u) => u.id !== v.id);
      return [...new Set(list.map((u) => u.department))].map((d) => row(deptName(d), completionOf(c.id, list.filter((u) => u.department === d).map((u) => u.id)))).sort((a, b) => a.who.localeCompare(b.who));
    }) },
  { id: "status-360", title: "360 status", group: "People", permission: "performance:manage", about: "360 feedback in each cycle: lists sent and approved, people asked and answers. Never who answered.",
    columns: [col("cycle", "Cycle"), col("people", "People in the cycle", "number"), col("lists", "Lists sent", "number"), col("approved", "Lists approved", "number"), col("asked", "Answers asked for", "number"), col("answers", "Answers", "number")],
    filters: [],
    run: (f, v) => status360(v.id).map((r) => ({ cycle: r.cycleName, people: r.people, lists: r.lists, approved: r.approved, asked: r.asked, answers: r.answers })) },
  { id: "appeals", title: "Appeals", group: "People", permission: "performance:manage", about: "Disagreements with a released result, by cycle and state. Counts only.",
    columns: [col("cycle", "Cycle"), col("total", "Appeals", "number"), { ...col("waiting", "Waiting", "number"), tone: "warn" }, { ...col("late", "Late", "number"), tone: "bad" }, col("kept", "Rating kept", "number"), col("changed", "Rating changed", "number")],
    filters: [],
    run: (f, v) => appealCounts(v.id).map((r) => ({ cycle: r.cycleName, total: r.total, waiting: r.waiting, late: r.late, kept: r.kept, changed: r.changed })) },
  { id: "improvement-plans", title: "Plans", group: "People", permission: "performance:manage", about: "Improvement plans by state. A count and nothing else.",
    columns: [col("state", "State"), col("count", "Plans", "number")], filters: [],
    run: (f, v) => planCounts(v.id).map((r) => ({ state: PLAN_STATUS[r.status], count: r.count })) },
  // EN1: totals only; a group of fewer than 5 is folded into Other (docs/engagement.md)
  { id: "survey-participation", title: "Survey participation", group: "People", permission: "engagement:manage", about: "How many of each survey's audience have answered, by department. While a survey is open: the overall count. Never names.",
    columns: [col("survey", "Survey"), col("department", "Department"), col("people", "People", "number"), col("answered", "Answered", "number")], filters: [],
    run: (f, v) => participationByDepartment(v.id) },
  { id: "engagement-results", title: "Engagement results", group: "People", permission: "engagement:manage", about: "Scores of closed surveys, only for groups of 5 answers or more.",
    columns: [col("survey", "Survey"), col("group", "Group"), col("question", "Question"), col("answers", "Answers", "number"), col("score", "Score")], filters: [],
    run: (f, v) => resultRows(v.id) },
  { id: "job-history", title: "Job history changes", group: "People", permission: "users:view", about: "Changes to designation, department, manager, work location and employment type that take effect in a period.",
    columns: [col("person", "Person"), col("change", "Change"), col("effective", "Effective", "date"), col("status", "Status"), col("recordedBy", "Recorded by")], filters: dateFilters,
    run: (f) => allJobChanges().filter((c) => c.status !== "cancelled" && c.effective >= f.from && c.effective <= f.to)
      .map((c) => ({ person: getUser(c.userId)?.name ?? c.userId, change: changeWords(c), effective: c.effective, status: c.status === "applied" ? "Applied" : "Takes effect later", recordedBy: getUser(c.recordedBy)?.name ?? c.recordedBy }))
      .sort((a, b) => a.effective.localeCompare(b.effective) || a.person.localeCompare(b.person)) },
  // RC1: hiring (data/rec-reports.js). Counts only: no candidate, no pay. A hiring manager runs them over the openings they asked for.
  { id: "hiring-funnel", title: "Hiring funnel", group: "People", permission: "recruitment:manage", alsoForOpenings: true, about: "Candidates in each stage, for every opening. Counts only.",
    columns: [col("opening", "Opening"), col("designation", "Role"), col("department", "Department"), col("applied", "Applied", "number"), col("screening", "Screening", "number"), col("interview", "Interview", "number"), col("offer", "Offer", "number"), { ...col("hired", "Hired", "number"), tone: "good" }, col("rejected", "Rejected", "number"), col("withdrawn", "Withdrawn", "number"), col("total", "All", "number")], filters: [deptFilter()],
    run: (f, v, scope) => hiringFunnel(scope, f.department).map(withDept) },
  { id: "time-to-hire", title: "Time to hire", group: "People", permission: "recruitment:manage", alsoForOpenings: true, about: "Average days from an approved opening to an accepted offer.",
    columns: [col("opening", "Opening"), col("designation", "Role"), col("department", "Department"), col("accepted", "Offers accepted", "number"), col("days", "Average days", "number")], filters: [deptFilter()],
    run: (f, v, scope) => timeToHire(scope, f.department).map(withDept) },
  { id: "source-quality", title: "Source quality", group: "People", permission: "recruitment:manage", alsoForOpenings: true, about: "Where candidates come from, and how many reach an interview or are hired.",
    columns: [col("source", "Source"), col("candidates", "Candidates", "number"), col("interviewed", "Interviewed", "number"), { ...col("hires", "Hired", "number"), tone: "good" }], filters: [],
    run: (f, v, scope) => sourceQuality(scope) },
  { id: "offer-acceptance", title: "Offer acceptance", group: "People", permission: "recruitment:manage", alsoForOpenings: true, about: "Offers sent, accepted and declined, by department.",
    columns: [col("department", "Department"), col("sent", "Sent", "number"), { ...col("accepted", "Accepted", "number"), tone: "good" }, { ...col("declined", "Declined", "number"), tone: "warn" }, col("expired", "Expired", "number"), col("waiting", "No answer yet", "number")], filters: [deptFilter()],
    run: (f, v, scope) => offerAcceptance(scope, f.department).map(withDept) },
  { id: "open-positions", title: "Open positions", group: "People", permission: "recruitment:manage", alsoForOpenings: true, about: "Openings that still need people, and how long they have been open.",
    columns: [col("opening", "Opening"), col("designation", "Role"), col("department", "Department"), col("state", "Status"), col("headcount", "Needed", "number"), col("hired", "Hired", "number"), col("left", "Still needed", "number"), col("inProcess", "In process", "number"), col("ageDays", "Days open", "number")], filters: [deptFilter()],
    run: (f, v, scope) => openPositions(scope, f.department).map(withDept) },
  // PY2: payment, settlements and arrears (docs/payroll-payment-settlement.md): counts and totals, never a name or an account number
  { id: "payment-status", title: "Payment status", group: "Money", permission: "payroll:create", about: "Each approved run's payments by state. Counts and totals only.",
    columns: [col("run", "Run"), col("kind", "Kind"), col("state", "State"), col("count", "Payments", "number"), col("total", "Total", "money")], filters: [],
    run: () => paymentMonths().flatMap((m) => Object.entries(paymentCounts(m)).flatMap(([kind, states]) => Object.entries(states).map(([s, c]) => ({ run: monthWords(m), kind: kind === "settlement" ? "Settlement" : "Salary", state: PAY_STATE[s], count: c.count, total: c.total })))) },
  { id: "bank-files", title: "Bank files", group: "Money", permission: "payroll:create", about: "Every bank file made: how many payments, the total and its SHA-256. Never who is in it.",
    columns: [col("file", "File"), col("run", "Run"), col("count", "Payments", "number"), col("total", "Total", "money"), col("hash", "SHA-256"), col("by", "Made by"), col("on", "Made on", "date")], filters: [],
    run: () => payBox("payroll-files").list.map((x) => ({ file: x.id, run: monthWords(x.run), count: x.count, total: x.total, hash: x.hash, by: getUser(x.by)?.name ?? x.by, on: localDay(x.at) })).reverse() },
  { id: "settlements", title: "Settlements", group: "Money", permission: "payroll:create", about: "Final settlements by state. Counts and totals only.",
    columns: [col("state", "State"), col("count", "Settlements", "number"), col("total", "To pay", "money"), col("toRecover", "To recover", "money")], filters: [],
    run: () => { const c = settlementCounts(); return Object.keys(SETTLEMENT_STATUS).filter((s) => c[s]).map((s) => ({ state: SETTLEMENT_STATUS[s], ...c[s] })); } },
  { id: "arrears", title: "Arrears", group: "Money", permission: "payroll:create", about: "Backdated salary changes and what is owed for months already approved. Counts and totals only.",
    columns: [col("state", "State"), col("count", "Salary changes", "number"), col("total", "Total", "money")], filters: [],
    run: () => { const c = arrearsCounts(), words = { waiting: "Waiting for a run", ready: "Ready to add", added: "Added as one-time items", none: "Nothing owed" }; return Object.keys(words).filter((k) => c[k].count).map((k) => ({ state: words[k], ...c[k] })); } },
  ...FT1_DEFS,   // FT1
  ...PL1_DEFS,   // PL1
  ...RT4B_DEFS,   // RT4b
];

// the viewer's scope for a report: { scope: null | Set } or null (not allowed)
function scopeFor(v, def) {
  if (hasPermission(v, def.permission)) return { scope: null, words: "everyone" };
  if (def.alsoForReports) {
    const team = new Set(directReportsOf(v.id).filter((u) => u.status !== "inactive").map((u) => u.id));
    if (team.size) return { scope: team, words: "your team" };
  }
  if (def.alsoForOpenings) {   // RC1: the openings a hiring manager asked for (ids of openings, not of people)
    const mine = openingScope(v.id);
    if (mine.size) return { scope: mine, words: "your openings" };
  }
  return null;
}
const publicDef = (d, words, s = catalogSettings()) => ({ id: d.id, title: d.title, group: d.group, about: d.about, columns: d.columns.map((c) => ({ ...c })), filters: d.filters.map((x) => (x.key === "department" ? deptFilter() : { ...x })), scope: words,
  ...(s.groupNames[d.group] ? { groupLabel: s.groupNames[d.group] } : {}), ...(s.recommended.includes(d.id) ? { recommended: true } : {}) });   // AD1: only when set

export function reportsFor(viewerId) {
  const v = active(viewerId);
  if (!v) return [];
  const set = catalogSettings();
  return DEFS.map((d) => { const s = set.disabled.includes(d.id) ? null : scopeFor(v, d); return s ? publicDef(d, s.words, set) : null; }).filter(Boolean);
}

// AD1: every definition (no rows, no rows run) for the Admin's catalog, and the people who may run one today
export const reportDefinitions = () => DEFS.map((d) => ({ id: d.id, title: d.title, group: d.group, about: d.about, permission: d.permission, alsoForReports: Boolean(d.alsoForReports), ...(d.alsoForOpenings ? { alsoForOpenings: true } : {}), columns: d.columns.map((c) => ({ ...c })) }));
export function reportAccess(id) {
  const def = DEFS.find((d) => d.id === id);
  const out = { everyone: [], team: [] };
  if (!def) return out;
  for (const u of getAllUsers()) {
    if (u.status === "inactive") continue;
    const s = scopeFor(u, def);
    if (s) out[s.scope === null ? "everyone" : "team"].push(u.id);
  }
  return out;
}

// the filters as the report will use them: dates checked, the period defaulting to this month so far; an unknown filter is dropped
export function cleanFilters(def, given = {}) {
  const today = todayLocal(), out = {};
  for (const x of def.filters) {
    const raw = String(given[x.key] ?? "").trim();
    if (x.type === "date") out[x.key] = raw || (x.key === "from" ? monthStart(today) : today);
    else out[x.key] = raw;
  }
  return out;
}
export function runReport(viewerId, id, filters = {}) {
  const v = active(viewerId), def = DEFS.find((d) => d.id === id);
  if (!v || !def) return fail("That report wasn't found.");
  const s = scopeFor(v, def);
  if (!s) return fail("You can't run this report.");
  if (isDisabled(def.id)) return fail("This report is turned off.");   // AD1
  const f = cleanFilters(def, filters);
  if (def.filters.some((x) => x.key === "from")) {
    if (!isValidDate(f.from) || !isValidDate(f.to)) return fail("Use real dates.");
    if (f.from > f.to) return fail("The start date is after the end date.");
    if (dayNumber(f.to) - dayNumber(f.from) + 1 > MAX_RANGE_DAYS) return fail(`Choose a period of at most ${MAX_RANGE_DAYS} days.`);
  }
  if (f.department && !getAllDepartments().some((d) => d.code === f.department)) return fail("That department wasn't found.");
  const rows = def.run(f, v, s.scope);
  return { ok: true, id: def.id, title: def.title, columns: def.columns.map((c) => ({ ...c })), rows, scope: s.words, filters: f };
}
// AD1: columns (a saved view's): a subset of this report's own columns, in that order; anything else in the list is dropped, and a list with
// none of them means every column. Each export writes an audit row: the report id and the row count, never the data.
export function reportCsv(viewerId, id, filters = {}, columns = null, now = Date.now()) {
  const r = runReport(viewerId, id, filters);
  if (!r.ok) return r;
  const picked = [...new Set(Array.isArray(columns) ? columns : [])].map((k) => r.columns.find((c) => c.key === k)).filter(Boolean);
  const cols = picked.length ? picked : r.columns;
  logEvent({ actorId: viewerId, kind: "report-exported", detail: `report ${id}: ${r.rows.length} rows` }, now);
  return { ok: true, name: `${id}.csv`, count: r.rows.length, text: toCsv([cols.map((c) => c.label), ...r.rows.map((row) => cols.map((c) => row[c.key] ?? ""))]) };
}

// RT4b: the same file from the rows the report's table shows this person (its column filters and search applied; the rows come from
// runReport for this viewer, so nothing beyond what they may see), and the same ONE audit row. columns: the keys shown, in order.
export function reportCsvFrom(viewerId, id, rows, columns = null, now = Date.now()) {
  const r = runReport(viewerId, id, {});
  if (!r.ok) return r;
  const list = Array.isArray(rows) ? rows : [];
  const picked = [...new Set(Array.isArray(columns) ? columns : [])].map((k) => r.columns.find((c) => c.key === k)).filter(Boolean);
  const cols = picked.length ? picked : r.columns;
  logEvent({ actorId: viewerId, kind: "report-exported", detail: `report ${id}: ${list.length} rows` }, now);
  return { ok: true, name: `${id}.csv`, count: list.length, text: toCsv([cols.map((c) => c.label), ...list.map((row) => cols.map((c) => row[c.key] ?? ""))]) };
}

// ---------- saved filters (per person) ----------
const key = (userId) => `report-filters:${userId}`;
const readBox = (userId) => { const b = load(key(userId)); return b && b.version === 1 && b.byReport && typeof b.byReport === "object" ? b : { version: 1, byReport: {} }; };
export function savedFilters(userId, id) {
  const def = DEFS.find((d) => d.id === id);
  if (!active(userId) || !def) return null;
  const s = readBox(userId).byReport[id];
  return s && typeof s === "object" ? Object.fromEntries(def.filters.filter((x) => typeof s[x.key] === "string").map((x) => [x.key, s[x.key]])) : null;
}
export function saveFilters(userId, id, filters = {}) {
  const def = DEFS.find((d) => d.id === id);
  if (!active(userId) || !def || !scopeFor(active(userId), def) || isDisabled(id)) return fail("You can't save filters for this report.");
  const b = readBox(userId);
  b.byReport[id] = Object.fromEntries(def.filters.map((x) => [x.key, String(filters[x.key] ?? "").trim()]));
  return save(key(userId), b) ? { ok: true } : fail("Couldn't save. Browser storage may be full or disabled.");
}
export function clearSavedFilters(userId, id) {
  if (!active(userId)) return fail("Sign in first.");
  const b = readBox(userId);
  delete b.byReport[id];
  return save(key(userId), b) ? { ok: true } : fail("Couldn't save. Browser storage may be full or disabled.");
}