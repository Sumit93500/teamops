// The Admin dashboard (pages/dashboard/admin.html + assets/js/pages/admin-dashboard.js), ported: the stats (total, present
// today, this month's payroll draft, items to reorder), the attendance rate for the last 14 days (a FlowArea since Round C,
// block 3; "No data in this range." when nobody was expected on any day, round 5's rule), what waits for the
// person (the approval card's Review), headcount by department, recent activity (by permission, as before), and today's
// attendance (search, department, 10 a page, Export). Rows and list items come from the old builders (ui/Nodes.jsx), so
// their markup, words and the CSV export are the old page's own.
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { useEffect, useState } from "react";
import { bump } from "../data/bus.js";
import { Link } from "react-router-dom";
import { getUser, getAllUsers, getAllDepartments, activeHeadcount } from "../../../assets/js/data/store.js";
import { runMonth, payrollRun, runTotals } from "../../../assets/js/data/payroll-store.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { teamFor, summaryRange, allRegularizations } from "../../../assets/js/data/attendance-store.js";
import { shiftTeamFor } from "../../../assets/js/data/shift-days.js";   // SH1: today by each person's shift
import { statusNodes, shiftCell } from "../ui/shifts.jsx";
import { allRequests } from "../../../assets/js/data/leave-store.js";
import { allExpenses } from "../../../assets/js/data/expenses-store.js";
import { allAssetRequests } from "../../../assets/js/data/asset-requests-store.js";
import { allMovements, getItem } from "../../../assets/js/data/inventory-store.js";
import { lowStock } from "../../../assets/js/data/stock-ledger.js";   // QA-FIX2: Items to reorder counts what Stock movements lists (its Items, ?stock=low)
import { tileTarget } from "../components/TileLink.jsx";   // QA-FIX2
import {
  el, todayIso, formatRange, monthName, departmentName, personCell, plural, nameOf, typeLabel, requestDates, formatDays, formatDay,
  initials, avatarClass, localDateOf, showReason,
} from "../../../assets/js/ui/leave-view.js";
import { dayBadge, presentNote, checkInCell, hoursCell, correctionDetails } from "../../../assets/js/ui/attendance-view.js";
import { STAGE_NAME as EXPENSE_STAGE, categoryLabel } from "../../../assets/js/ui/expense-view.js";
import { STAGE_NAME as ASSET_STAGE, requestTitle as assetRequestTitle } from "../../../assets/js/ui/asset-request-view.js";
import { assetTypeLabel, movementTypeLabel, officeDate } from "../../../assets/js/ui/inventory-view.js";
import { attendanceRateChart, headcountChart, valuesOf } from "../../../assets/js/data/chart-data.js";
import { rupees } from "../../../assets/js/ui/money.js";
import { csvColumns, csvRows, csvStat, initExports } from "../../../assets/js/ui/csv-export.js";
import { waitingFor } from "../data/waiting.js";
import { changeText } from "../../../assets/js/data/employee-record.js";
import { cardLink } from "../ui/ApprovalCard.jsx";
import ItReviewCard from "../ui/itCards.jsx";   // IT2
import { TYPES as IT_TYPES } from "../../../assets/js/data/it-rules.js";
import { can } from "../../../assets/js/core/rbac.js";
import { resolvePageLink } from "../../../assets/js/core/paths.js";
import Frame from "../ui/Frame.jsx";
import Nodes from "../ui/Nodes.jsx";
import { StatStrip, StatCard } from "../components/Basics.jsx";
import { VisitsNoCheckIn } from "../ui/visits.jsx";   // CV1c (FIN A3: VisitsToday is in the dashboard's row of three)
import { ticketLabel } from "../../../assets/js/data/helpdesk.js";   // FT1
import { FlowArea, DonutList } from "../components/charts/Charts.jsx";   // Round C, block 3: the rate flows, headcount is a donut
import { ChartCard } from "../components/charts/ChartCard.jsx";
import { useData, useSession, useCan } from "../data/hooks.js";
import { countText } from "../data/counts.js";   // F2: one counter wording
import { pageUrl, DIRECTORY } from "../routes.js";
import { withSessions } from "../ui/sessionsList.js";   // CI2: a day's sessions in the Hours cell
import { tripDetails, advanceDetails } from "../ui/travel.jsx";   // TE1
import { exitTitle, exitDetails, withdrawalTitle, withdrawalDetails, taskTitle, taskDetails } from "../ui/exitflow.jsx";   // OX1
import DashFrame from "../ui/DashFrame.jsx";   // SD1: the shared dashboard (TD1's My tasks card is now its tiles and attention list)
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import { emptyNode } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

csvColumns("admin-dashboard-attendance", { Employee: { split: "Work email" } });   // Round Data export part 2

const PAGE = "dashboard/admin.html";
const CHART_DAYS = 14, PAGE_SIZE = 10, SHOWN_APPROVALS = 4, SHOWN_ACTIVITY = 5;
const MARK_ICON = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6";   // F1: Mark attendance, as on the Employee dashboard
const ICONS = {
  total: "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-2a4 4 0 0 0-3-3.8M16 3.2a3.5 3.5 0 0 1 0 6.6",
  present: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2",
  payroll: "M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-4v4M17 14h1",
  stock: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
};

// ---------- pending approvals (admin-dashboard.js renderApprovals) ----------
const sentOn = (request) => request.appliedOn ?? (request.requestedAt ? localDateOf(request.requestedAt) : localDayOf(request.enteredAt));
const APPROVAL_TEXT = {
  itApprovals: (r) => [`IT request: ${r.title}`, `${IT_TYPES[r.type]?.label ?? r.type}, raised by ${nameOf(r.requesterId)}`],   // IT2
  leave: (r) => [`${nameOf(r.userId)}, ${typeLabel(r.type).toLowerCase()}`, `${requestDates(r)}, ${formatDays(r.days)}`],
  corrections: (r) => [`Regularization: ${nameOf(r.userId)}`, `${formatDay(r.date)}: ${correctionDetails(r)}`],
  expenses: (c) => [`Expense claim: ${nameOf(c.userId)}`, `${rupees(c.amount)}, ${categoryLabel(c.category)}, ${EXPENSE_STAGE[c.stage]} stage`],
  assets: (r) => [`Asset request: ${nameOf(r.userId)}`, `${assetRequestTitle(r)}, ${ASSET_STAGE[r.stage]} stage`],
  salary: (p) => [`Salary change: ${nameOf(p.userId)}`, `${rupees(p.gross)} a month from ${formatDay(p.effectiveFrom, true)}, proposed by ${nameOf(p.enteredBy)}`],
  locations: (r) => [`Home location change: ${nameOf(r.userId)}`, `${r.kind === "permanent" ? "Permanent" : "Temporary"} home to ${r.place.address}`],
  profile: (r) => [`Bank and tax change: ${nameOf(r.userId)}`, changeText(r).map(([l, v]) => `${l}: ${v}`).join("; ")],   // E1
  overtime: (o) => [`Overtime: ${nameOf(o.userId)}`, `${formatDay(o.date)}: ${o.minutes} min on ${o.shiftName}`],   // SH1
  unlock: (q) => [`Locked account: ${nameOf(q.userId)}`, `${q.attempts} failed sign-ins; Unlock now or Dismiss`],   // F2
  visitLocations: (v) => [`Visit location: ${nameOf(v.userId)}`, `${v.siteName}, ${v.side === "out" ? "check-out" : "check-in"} ${formatDay(v.date)} without a location`],   // CV1b
  places: (p) => [p.kind === "temporary" ? `Temporary place: ${nameOf(p.userId)}` : `Location change: ${nameOf(p.userId)}`, `${p.name}: ${p.reason}`],   // CI2
  trips: (t) => [`Trip: ${nameOf(t.userId)}`, tripDetails(t)],   // TE1
  advances: (a) => [`Advance: ${nameOf(a.userId)}`, advanceDetails(a)],
  tickets: (t) => [`Helpdesk: ${t.requesterName}`, `${ticketLabel(t.id)}, ${t.subject}`],   // HD1
  goals: (g) => [`Goal: ${nameOf(g.userId)}`, g.title], reviewReopens: (r) => [`Self-review: ${nameOf(r.userId)}`, "Asks to reopen it"],   // PM1
  appeals: (a) => [`Appeal: ${nameOf(a.userId)}`, `Disagrees with the result of ${a.cycleName}`], plans: (p) => [`Improvement plan: ${nameOf(p.userId)}`, `Proposed by ${p.proposedByName}`],   // PM2
  requisitions: (r) => [`Opening: ${r.designation}`, `${r.headcount} ${r.headcount === 1 ? "person" : "people"}, ${r.departmentName}`], settlements: (s) => [`Final settlement: ${s.name}`, `₹${s.statement.net.toLocaleString("en-IN")}, last day ${formatDay(s.lastDay)}`], payitems: (i) => [`${i.label}: ${i.name}`, `₹${i.amount.toLocaleString("en-IN")}, added by ${i.addedByName}`], offers: (o) => [`Offer: ${o.candidate}`, `${o.designation}, joins ${formatDay(o.joiningDate)}`],   // RC1
  exits: (r) => [exitTitle(r), exitDetails(r)], exitWithdrawals: (r) => [withdrawalTitle(r), withdrawalDetails(r)], planTasks: (t) => [taskTitle(t), taskDetails(t)],   // OX1
  visits: (v) => [`Visit: ${nameOf(v.userId)}`, `${v.siteName}, ${formatDay(v.date)}${v.toDate && v.toDate !== v.date ? ` to ${formatDay(v.toDate)}` : ""}${v.sameDay ? " (same day)" : ""}`],   // CV1
};
function approvalItems(waiting, refresh) {
  const shown = waiting.slice(0, SHOWN_APPROVALS);
  if (!shown.length) return [emptyNode("Nothing is waiting for you.", "card__body text-sm text-muted")];
  return shown.map(({ kind, request }) => {
    const [title, sub] = APPROVAL_TEXT[kind](request);
    const item = el("div", "list__item");
    item.dataset.requestId = request.id;
    const content = el("div", "list__content");
    content.append(el("span", "list__title", title), el("span", "list__sub", sub));
    const open = el("a", "btn btn--sm", "Review");
    open.href = resolvePageLink("requests/approvals-inbox.html");
    cardLink(open, kind, request.id, { refresh });   // the approval card (round 14G); still a link to the inbox
    item.append(el("div", avatarClass(request.userId), initials(kind === "tickets" ? request.requesterName : nameOf(request.userId))), content, open);
    return item;
  });
}

// ---------- recent activity (admin-dashboard.js renderActivity) ----------
const STEP_DOT = { applied: "warning", approved: "success", rejected: "danger", cancelled: "muted", paid: "success", fulfilled: "success", closed: "primary" };
const MOVEMENT_DOT = { in: "success", return: "success", out: "primary", adjustment: "warning" };
const chainEvents = (records, sent, what) => records.flatMap((r) => r.history
  .filter((h) => STEP_DOT[h.decision])
  .map((h) => ({ at: h.at, date: localDateOf(h.at), dot: STEP_DOT[h.decision], text: h.decision === "applied" ? sent(r) : `${what(r)} ${h.decision} by ${nameOf(h.byUserId)}` })));
const leaveWhat = (r) => `${typeLabel(r.type).toLowerCase()} for ${requestDates(r)}`;
const assetWhat = (r) => assetTypeLabel(r.assetType).toLowerCase();
function movementEvent(m) {
  const change = m.change > 0 ? `+${m.change}` : String(m.change);
  const tag = m.assetTag ? ` (${m.assetTag})` : "";
  return { at: m.at, date: officeDate(m.at), dot: MOVEMENT_DOT[m.type] ?? "primary", text: `${movementTypeLabel(m.type)}: ${change} ${getItem(m.sku)?.name ?? m.sku}${tag}, by ${nameOf(m.recordedBy)}` };
}
const ACTIVITY_SOURCES = [
  { permission: "leave:approve", name: "leave", events: () => chainEvents(allRequests(), (r) => `Leave request from ${nameOf(r.userId)}: ${leaveWhat(r)}`, (r) => `${nameOf(r.userId)}'s ${leaveWhat(r)}`) },
  { permission: "attendance:approve", name: "corrections", events: () => chainEvents(allRegularizations(), (r) => `Regularization request from ${nameOf(r.userId)} for ${formatDay(r.date)}`, (r) => `${nameOf(r.userId)}'s regularization for ${formatDay(r.date)}`) },
  { permission: "expenses:view", name: "expenses", events: () => chainEvents(allExpenses(), (c) => `Expense claim from ${nameOf(c.userId)}, ${rupees(c.amount)}`, (c) => `${rupees(c.amount)} claim from ${nameOf(c.userId)}`) },
  { permission: "assets:view", name: "asset requests", events: () => chainEvents(allAssetRequests(), (r) => `Asset request from ${nameOf(r.userId)}: ${assetWhat(r)}`, (r) => `${nameOf(r.userId)}'s ${assetWhat(r)} request`) },
  { permission: "inventory:view", name: "stock", events: () => allMovements().map(movementEvent) },
];
const listText = (names) => {
  const text = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}` : names.join("");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
function activityItems(sources) {
  const events = sources.flatMap((source) => source.events()).sort((a, b) => b.at.localeCompare(a.at)).slice(0, SHOWN_ACTIVITY);
  if (!events.length) return [emptyNode(sources.length ? "No activity yet." : "Nothing here you have access to.", "card__body text-sm text-muted")];
  return events.map((event) => {
    const item = el("div", "activity__item");
    const text = el("div", "activity__text", event.text);
    text.append(el("span", "activity__time", formatDay(event.date)));
    item.append(el("span", `activity__dot activity__dot--${event.dot}`), text);
    return item;
  });
}

// ---------- today's attendance (admin-dashboard.js row) ----------
function row({ person, day }) {
  const tr = el("tr");
  const status = el("td");
  const [badge, ...more] = statusNodes(day);   // SH1: Short leave, Weekly off, Incomplete too
  status.append(badge, ...more);
  showReason(badge, badge.title);   // an Overdue badge's time in words too, not only on hover (round 14E part 2)
  tr.append(personCell(day.userId, person, person?.email ?? ""), el("td", "", day.userId), el("td", "", departmentName(person?.department)), shiftCell(day), status, checkInCell(day), withSessions(hoursCell(day), day));
  return tr;
}
function emptyRow(text) {
  const td = el("td", "text-muted");
  td.append(emptyNode(text, "", "div"));
  td.colSpan = 7;
  const tr = el("tr");
  tr.append(td);
  return tr;
}

const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
// QA-FIX2 (C): the Waiting for approval tile's line counts what the page lists (POLISH-2 H11: the home's Needs you, or Pending approvals): all of them up to four, else the first four
export const waitingNote = (n) => (!n ? "Nothing waiting" : n <= SHOWN_APPROVALS ? `All ${n} listed on this page` : `${SHOWN_APPROVALS} of ${n} listed on this page`);

export default function AdminDashboard() {
  const { userId, role } = useSession();
  const canExport = useCan("reports:export"), canCreate = useCan("users:create"), canMark = useCan("attendance:mark");
  const canPayroll = useCan("payroll:view"), canStock = useCan("inventory:view");
  const today = todayIso();
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [page, setPage] = useState(1);

  const d = useData(() => {
    const people = new Map(getAllUsers().map((u) => [u.id, u]));
    const all = shiftTeamFor(today).map((day) => ({ day, person: people.get(day.userId) }));
    const range = summaryRange(addDays(today, -(CHART_DAYS - 1)), today);   // one storage read; today is the last day
    const waiting = Object.entries(waitingFor(userId, role?.key))
      .flatMap(([kind, list]) => list.map((request) => ({ kind, request })))
      .sort((a, b) => sentOn(b.request).localeCompare(sentOn(a.request)) || b.request.id.localeCompare(a.request.id, "en", { numeric: true }));
    const run = canPayroll ? (() => { const { year, month } = runMonth(today); const r = payrollRun(year, month); return { month, gross: runTotals(r).gross, rows: r.rows.length }; })() : null;
    return { all, range, waiting, run, alerts: canStock ? lowStock(userId).map((i) => ({ ...i, status: i.onHand <= 0 ? "out" : "low" })) : null, users: getAllUsers().length, active: activeHeadcount(),
      rate: attendanceRateChart(range, today), heads: headcountChart(), sources: ACTIVITY_SOURCES.filter((s) => can(s.permission)), departments: getAllDepartments() };
  }, [userId, role?.key, today, canPayroll, canStock]);

  // the table: search by name, a department, 10 a page
  const query = search.trim().toLowerCase();
  const rows = d.all.filter((r) => (!dept || r.person?.department === dept) && (!query || (r.person?.name ?? "").toLowerCase().includes(query)));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), pages);
  const shown = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const span = shown.length ? `${(current - 1) * PAGE_SIZE + 1}–${(current - 1) * PAGE_SIZE + shown.length}` : "0";
  const filteredRows = rows.length < d.all.length;
  const rowsMeta = filteredRows ? `${countText(shown.length, rows.length, "employee", { filtered: true })} (${d.all.length} active)` : countText(shown.length, rows.length, "employee", { range: span });

  // the rate chart (admin-dashboard.js renderChart)
  const [rate, present, expected] = ["Rate", "Present", "Expected"].map((name) => valuesOf(d.rate, name));
  const { from, to, todayOpen } = d.rate.period;
  // Round C, block 3: the days as a FlowArea: a day with nobody expected (a day off) is a gap; each point's note says who was in
  const rateChart = { title: "Attendance rate", unit: "%", labels: d.rate.labels, empty: d.rate.empty,
    series: [{ name: "Rate", values: d.rate.labels.map((_, i) => (expected[i] ? rate[i] : null)) }],
    notes: d.rate.labels.map((_, i) => (!expected[i] ? (d.rate.marks[i].off ? "day off" : "nobody expected") : `${present[i]} of ${expected[i]} expected${d.rate.marks[i].partial ? ", so far" : ""}`)) };
  const rates = rate.filter((r, i) => expected[i] && !d.rate.marks[i].partial);
  const rateLabel = rates.length
    ? `Attendance rate, ${formatRange(from, to)}: between ${Math.min(...rates)} and ${Math.max(...rates)} percent on working days`
    : `Attendance rate, ${formatRange(from, to)}: no finished working days`;
  // CH2: the tile's change, the last finished working day against the one before, in percentage points
  const rateDelta = (r) => {
    if (r.length < 2) return null;
    const diff = Math.round((r.at(-1) - r.at(-2)) * 10) / 10;
    return { direction: diff > 0 ? "up" : diff < 0 ? "down" : "flat", text: diff ? `${Math.abs(diff).toFixed(1)} pts on the day before` : "Same as the day before" };
  };
  const inactive = d.users - d.active;
  const todaySummary = d.range[d.range.length - 1];
  const stockNote = d.alerts && (d.alerts.length
    ? [d.alerts.filter((i) => i.status === "out").length ? `${d.alerts.filter((i) => i.status === "out").length} out of stock` : "", d.alerts.length - d.alerts.filter((i) => i.status === "out").length ? `${d.alerts.length - d.alerts.filter((i) => i.status === "out").length} low` : ""].filter(Boolean).join(", ")
    : "Nothing below its reorder level");

  // the Export button (ui/csv-export.js): every table in main, the stats with their plain numbers
  useEffect(() => { initExports(document.getElementById("main")); }, []);
  useEffect(() => {
    csvRows("admin-dashboard-attendance", () => rows.map(row));   // the export: every page
    if (d.run) csvStat(document.querySelector('#main [data-stat="payroll"]'), d.run.gross, "₹");
  });

  return (
    <Frame page={PAGE}>
      <>
        <DashFrame kind="admin" title="Admin dashboard" subtitle="The company today" actions={<><button className="btn" type="button" data-permission="reports:export" hidden={!canExport || undefined} data-export data-export-stats="admin-dashboard-stats">Export</button><Link className="btn" to={pageUrl("users/user-form.html")} data-permission="users:create" hidden={!canCreate || undefined}><Icon d="M12 5v14M5 12h14" />Add employee</Link></>}
          numbers={
            <StatStrip label="Key numbers">
              <StatCard id="approvals" dom="approvals" icon={MARK_ICON} tone={3} label="Waiting for approval" value={String(d.waiting.length)} to={`${pageUrl("requests/approvals-inbox.html")}?tab=pending`}   // FIN A5: approvals, headcount, alerts; F26: the number opens its rows; QA-FIX2: the tile opens Approvals
                rows={{ title: "Waiting for approval", exportName: "waiting-for-approval", list: d.waiting.map((w) => ({ ...w, id: `${w.kind}-${w.request.id}` })), columns: [{ key: "id", label: "Request", render: (w) => w.request.id },
                  { key: "who", label: "Person", render: (w) => nameOf(w.request.userId ?? w.request.requesterId) }, { key: "sent", label: "Sent", type: "date", render: (w) => formatDay(sentOn(w.request)) }] }}
                note={waitingNote(d.waiting.length)} noteTone={d.waiting.length ? "down" : ""} />
              <StatCard id="total" dom="neutral" icon={ICONS.total} tone={1} label="Total employees" value={String(d.active)} to={tileTarget(`${pageUrl("users/users-list.html")}?status=current`) ?? pageUrl(DIRECTORY)}
                note={inactive ? `Not counting ${plural(inactive, "inactive employee", "inactive employees")}` : "No inactive employees"} />
              <StatCard id="present" dom="attendance" ring={todaySummary.expected ? todaySummary.present / todaySummary.expected : undefined} icon={ICONS.present} tone={2} label="Present today" value={String(todaySummary.present)} to={`${pageUrl("attendance/team-attendance.html")}?tab=present`} note={presentNote(todaySummary, d.all.map((r) => r.day))}
                trend={rates} trendLabel={rateLabel} delta={rateDelta(rates)} />

              <StatCard id="stock" dom="it" permission="inventory:view" hidden={!canStock} icon={ICONS.stock} tone={4} label="Items to reorder" to={`${pageUrl("inventory/stock-movements.html")}?stock=low`}
                value={d.alerts ? String(d.alerts.length) : "—"} note={d.alerts ? stockNote : ""} noteTone={d.alerts?.length ? "down" : ""} />
            </StatStrip>
          }
          cards={[   // POLISH-2 (H11): ui/HomeLayout.jsx places them by priority
            { id: "visits-no-checkin", priority: 22, el: <VisitsNoCheckIn /> },
            { id: "attendance-rate", priority: 100, el: (
            <section className="card">
              <div className="card__header">
                <h3 className="card__title">Attendance rate, last 14 days</h3>
                <span className="card__meta" id="rate-range">{formatRange(from, to)}</span>
              </div>
              <div className="card__body">
                <FlowArea id="rate-chart" chart={rateChart} label={rateLabel} labelHeader="Date" height={220} calm="Nobody was expected on these days." />
                <p className="text-xs text-muted mt-2" id="rate-note">{todayOpen
                  ? "Present out of expected. Weekends and holidays leave a gap; today counts so far until the shift ends."
                  : "Present out of expected. Weekends and holidays leave a gap."}</p>
              </div>
            </section>
            ) },
            { id: "approvals", priority: 105, home: false, el: (   // H2: the home's Needs you lists them
            <section className="card" id="admin-approvals">
              <div className="card__header">
                <h3 className="card__title">Pending approvals</h3>
                <span className="card__meta">{d.waiting.length ? `${Math.min(SHOWN_APPROVALS, d.waiting.length)} of ${d.waiting.length} shown` : "None"}</span>
              </div>
              <Nodes className="list" build={() => approvalItems(d.waiting, bump)} deps={[d]} />
            </section>
            ) },
            { id: "it-review", priority: 110, el: <ItReviewCard /> },
            // D2b's proof chart: the same headcountChart() numbers, drawn by the design system's DonutList (Round C, block 3; CH2: in the shared ChartCard)
            { id: "headcount", priority: 120, el: (
            <ChartCard title="Headcount by department" metaId="headcount-meta" subtitle={`${d.heads.total} total`} chart={d.heads} labelHeader="Department" exportName="headcount-by-department">
              <DonutList id="headcount-bars" chart={{ ...d.heads, unit: "people" }} labelHeader="Department" caption="people" emptyTitle="No people yet" emptyNext="Add people to departments to see them here." />
            </ChartCard>
            ) },
            { id: "activity", priority: 130, el: (
            <section className="card">
              <div className="card__header">
                <h3 className="card__title">Recent activity</h3>
                <span className="card__meta" id="admin-activity-meta">{listText(d.sources.map((s) => s.name))}</span>
              </div>
              <Nodes className="activity" id="admin-activity" build={() => activityItems(d.sources)} deps={[d]} />
            </section>
            ) },
            { id: "today", priority: 200, size: "full", el: (
          <section className="card">
            <div className="table__toolbar">
              <h3 className="card__title">Today's attendance</h3>
              <div className="table__filters">
                <div className="input-group">
                  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  <input className="input input--sm input--search" id="admin-search" type="search" placeholder="Search employees" aria-label="Search employees" data-table-filter="off"
                    value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                </div>
                <Select className="select select--sm" id="admin-dept" aria-label="Filter by department" value={dept} onChange={(e) => { setDept(e.target.value); setPage(1); }}>
                  <option value="">All departments</option>
                  {d.departments.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
                </Select>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table table--tight" data-export-name="admin-dashboard-attendance" data-export-exempt="a dashboard card; the dashboard's own Export writes it with the numbers" data-filter-exempt="a dashboard card; the dashboard's own Export writes it with the numbers">
                <thead>
                  <tr><th>Employee</th><th>ID</th><th>Department</th><th>Shift</th><th>Status</th><th>Check-in</th><th className="table__num">Hours</th></tr>
                </thead>
                <Nodes as="tbody" id="admin-rows" build={() => (shown.length ? shown.map(row) : [emptyRow(d.all.length ? "No employees match these filters." : "No active employees.")])} deps={[d, search, dept, current]} />
              </table>
            </div>
            <div className="card__footer">
              <span className="card__meta" id="admin-rows-meta">{rowsMeta}</span>
              <div className="btn-group">
                <button className="btn btn--sm" id="admin-prev" type="button" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
                <button className="btn btn--sm" id="admin-next" type="button" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
              </div>
            </div>
          </section>
            ) },
          ]} />
      </>
    </Frame>
  );
}
