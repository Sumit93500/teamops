// My attendance (pages/attendance/my-attendance.html + assets/js/pages/my-attendance.js), ported: the chosen month (this one
// and the three before it): the stats, the calendar, the month summary, the late-mark alert and the daily log (10 a page) with
// Request fix and Cancel; the "Request regularization" modal sends a correction through the store (its errors under their
// fields). Cancel asks in the in-app dialog (round 4) instead of window.confirm; the words are the old ones.
// L3: the daily log has a Place column (where each check-in came from: icon, name, distance; the check-out's place when it
// differs), a Flagged badge beside the status, and "Flagged only" to narrow the log to flagged days.
// SH1: the month is read by the shift (data/shift-days.js shiftMonthFor: before the shift rules start, the old month exactly);
// "Your shift" with the next check-in window; a Shift and an Overtime column; Short leave, Weekly off and Incomplete; the
// late-mark words follow the late-mark rule from the shift rules month (on by default, every 3rd: SH1b).
// AT1: the modal asks for a day fix (data/attendance-requests.js requestDayFix): the person's manager decides, HR can too; a fourth
// choice, Missed check-in and check-out, takes both times; a day with sample times (no stored record) offers no fix; Cancel cancels
// a day fix through cancelDayFix (an older correction through cancelRegularization).
// RS1: the Overtime column is overtime by the region rules of the person's office (data/overtime.js: the minutes, the rate, the part approved
// and the regular time); the day's flags (Forgot to check out, Less than 11 h rest, ...) are small pills beside the status; a night
// shift's day is one row, "10 Dec (night)".
import PolicyLink from "../ui/PolicyLink.jsx";   // PL1: the policy link
import { useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getUser } from "../../../assets/js/data/store.js";
import { managerFor } from "../../../assets/js/data/leave-store.js";
import { dayNumber } from "../../../assets/js/data/holidays.js";
import { ATTENDANCE_RULES as R, monthFor, cancelRegularization, regularizationsFor, getRegularization } from "../../../assets/js/data/attendance-store.js";
import { requestDayFix, cancelDayFix, isDayFix } from "../../../assets/js/data/attendance-requests.js";   // AT1
import { el, todayIso, formatDay, monthName, localDateOf, shortDate, plural, showReason } from "../../../assets/js/ui/leave-view.js";
import { hoursText, dayBadge } from "../../../assets/js/ui/attendance-view.js";
import { monthAttendanceChart, valuesOf } from "../../../assets/js/data/chart-data.js";
import Frame from "../ui/Frame.jsx";
import Nodes from "../ui/Nodes.jsx";
import Table, { TableDetached } from "../components/Table.jsx";   // Round B: the daily log on the shared Table
import { useToast } from "../ui/Toast.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { StatStrip, StatCard } from "../components/Basics.jsx";
import { NO_DATA } from "../components/Charts.jsx";
import { DonutList } from "../components/charts/Charts.jsx";   // Round C, block 3
import { ChartCard } from "../components/charts/ChartCard.jsx";
import { HeatGrid } from "../components/charts/HeatGrid.jsx";
import { myAttendanceHeat, ATTENDANCE_KINDS } from "../ui/heatData.js";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl } from "../routes.js";
import { stampsBy, stampKey } from "../data/stamps.js";
import { placeNode, flagNode } from "../ui/attendance.jsx";
import { AWAY_LABEL, awayText } from "../data/stamps.js";   // FIN (C17)
import { shiftMonthFor } from "../../../assets/js/data/shift-days.js";
import { latePolicy } from "../../../assets/js/data/shift-settings.js";
import { correctionContext } from "../../../assets/js/data/night-fix.js";   // CV1
import { ShiftLine, statusNodes, shiftCell } from "../ui/shifts.jsx";
import { sessionChoices } from "../ui/sessionsList.js";   // CI2: which check-in a fix is for
import { withSessions } from "../ui/sessionsList.js";   // CI2: a day's sessions in the Hours cell
import { overtimeForRange } from "../../../assets/js/data/overtime.js";   // RS1
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { otRegionCell, flagChips, nightDate } from "../ui/overtime.js";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import DateInput from "../ui/DateInput.jsx";   // POLISH-1 (D13): the one date field

const PAGE = "attendance/my-attendance.html";
const PAGE_SIZE = 10, MONTHS_BACK = 3;
const pad = (n) => String(n).padStart(2, "0");
const ordinal = (n) => `${n}${n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th"}`;
const forChart = (d) => (d.status === "on-site" ? { ...d, status: "present" } : d.status === "visit-planned" ? { ...d, status: "not-yet" } : d);   // CV1
const isOffOrEmpty = (day) => ["weekend", "weekly-off", "holiday", "no-data", "not-joined", "left"].includes(day.status);
const soFar = (days, today) => days.filter((d) => d.date <= today && !isOffOrEmpty(d) && d.status !== "not-yet" && !(d.status === "visit-planned" && !d.incomplete));   // CV1b: a visit not started yet is not a day so far
const ICONS = ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", "M4 20V10M10 20V4M16 20v-7M22 20H2", "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6"];
const TONES = [1, 3, 2, 4];
const SUMMARY_LABEL = { present: "On time", late: "Late", "half-day": "Half day", "on-leave": "On leave", absent: "Absent" };
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
// RS1: the month's overtime by region, by date
const otMonth = (userId, year, month) => {
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return new Map((overtimeForRange(userId, `${year}-${pad(month)}-01`, `${year}-${pad(month)}-${pad(last)}`, { now: officeNow() }) ?? []).map((o) => [o.date, o]));
};

function latestNote(request) {
  if (request.status === "pending") return `Latest: pending since ${formatDay(request.appliedOn)}`;
  const last = request.history[request.history.length - 1];
  const verb = { approved: "approved", rejected: "rejected", cancelled: "cancelled" }[request.status] ?? request.status;
  return `Latest: ${verb} on ${formatDay(localDateOf(last.at))}`;
}
function cellLook(day, today) {
  const wfh = day.mode === "wfh" ? " (WFH)" : "";
  switch (day.status) {
    case "present": return ["present", day.incomplete ? "No check-out" : `On time${wfh}`];
    case "late": return ["late", day.incomplete ? "Late, no check-out" : `Late${wfh}`];
    case "half-day": return ["late", "Half day"];
    case "short-leave": return ["late", "Short leave"];
    case "on-site": return ["present", day.incomplete ? "On-site, no check-out" : `On-site${day.visit?.siteName ? `: ${day.visit.siteName}` : ""}`];   // CV1
    case "visit-planned": return ["future", day.visit?.awaitingOk ? "Visit: OK needed" : "Visit not started"];
    case "weekly-off": return ["weekend", "Weekly off"];
    case "absent": return ["absent", "Absent"];
    case "on-leave": return ["leave", "On leave"];
    case "holiday": return ["holiday", day.holiday?.name ?? "Holiday"];
    case "weekend": return ["weekend", ""];
    case "no-data": return ["future", "No data"];
    case "not-joined": return ["future", "Not yet joined"];
    case "left": return ["future", "After leaving"];
    default: return ["future", day.date === today ? "Not in yet" : ""];
  }
}
function fixableIssue(day, today) {
  if (day.onSite) return "";   // CV1: a visit day is completed by HR or the visit page, not by a correction request
  if (day.regularized || day.regularization?.status === "pending") return "";
  if (day.checkIn && day.recordId === null) return "";   // AT1: sample times aren't a record
  const age = dayNumber(today) - dayNumber(day.date);
  if (age < 0 || age > R.requestWindowDays) return "";
  if (day.checkIn && day.minutesLate > 0) return "late-arrival";
  if (day.incomplete) return "missed-check-out";
  if (day.status === "absent" && !day.checkIn) return "missed-check-in";
  return "";
}
// FIN (C17): the chip of a check-out away from the check-in point (a flag only; a check-out is never refused)
const awayChip = (away) => { const s = el("span", "badge badge--warning badge--square fin-away", AWAY_LABEL); s.title = awayText(away); s.dataset.away = String(away.metresApart); return s; };
// my-attendance.js logRow; its buttons call the page's current handlers (on.current)
function logRow(day, today, on, canFix, stamp, ot = null) {   // RS1: ot, the day's overtime by region
  const tr = el("tr");
  tr.dataset.date = day.date;
  const status = el("td");
  const [badge, ...more] = statusNodes(day);
  status.append(badge, ...more);
  showReason(badge, badge.title);
  if (stamp?.flagged) status.append(" ", flagNode(stamp.reasons));
  if (stamp?.away) status.append(" ", awayChip(stamp.away));
  const chips = flagChips(ot?.flags);   // RS1
  if (chips) status.append(" ", chips);
  const actions = el("td", "table__actions");
  const pending = day.regularization?.status === "pending" ? day.regularization : null;
  const issue = fixableIssue(day, today);
  if (day.regularized) actions.append(el("span", "badge badge--success badge--square", "Regularized"));
  else if (pending) {
    const group = el("div", "btn-group");
    const cancel = el("button", "btn btn--sm btn--ghost", "Cancel");
    cancel.type = "button"; cancel.dataset.permission = "attendance:regularize"; cancel.hidden = !canFix;
    cancel.addEventListener("click", () => on.current.cancel(pending.id, day.date));
    group.append(el("span", "badge badge--warning badge--square", "Pending"), cancel);
    actions.append(group);
  } else if (issue) {
    const fix = el("button", "btn btn--sm", "Request fix");
    fix.type = "button"; fix.dataset.permission = "attendance:regularize"; fix.hidden = !canFix;
    fix.addEventListener("click", () => on.current.open(day.date, issue));
    actions.append(fix);
  }
  const place = el("td");
  place.append(placeNode(stamp));
  // FIN (C11): date, in, out, worked, place, status first; then the shift, overtime and actions
  tr.append(el("td", "", nightDate(shortDate(day.date), ot)), el("td", "", day.checkIn ? `${day.checkIn}${day.mode === "wfh" ? " (WFH)" : ""}` : "–"),
    el("td", "", day.incomplete ? "Not recorded" : (day.checkOut ?? "–")), withSessions(el("td", "table__num", day.minutesWorked === null ? "–" : hoursText(day.minutesWorked)), day), place, status, shiftCell(day), otRegionCell(ot, { regular: true }), actions);
  return tr;
}

// Round B: the daily log's columns on the shared Table (the same headings and classes as the hand-drawn table); each cell holds the nodes
// logRow drew for it (their buttons keep their handlers), in a wrapper that adds no box (design/roundb.css .dom-cell)
const LOG_HEADS = [["Date", "date", { filter: "text" }], ["In", "checkIn", { filter: "text" }], ["Out", "checkOut", { filter: "text" }], ["Worked", "hours", { num: true }], ["Place", "place"],
  ["Status", "status"], ["Shift", "shift"], ["Overtime", "overtime", { num: true }], ["Actions", "actions", { actions: true }]];   // FIN (C11): the clean order
function DomCell({ td }) {
  const detached = useContext(TableDetached);   // drawn off the page for an export: a copy, so the page's own nodes stay where they are
  if (!td.$nodes) td.$nodes = [...td.childNodes];
  if (detached) return <Nodes as="span" className="dom-cell" build={() => td.$nodes.map((n) => n.cloneNode(true))} deps={[td]} />;
  return <Nodes as="span" className="dom-cell" build={() => td.$nodes} deps={[td]} />;
}

const EMPTY_FORM = { date: "", issue: "", session: "0", time: "", timeOut: "", reason: "" };
const FIELD_ID = { date: "reg-date", issue: "reg-issue", session: "reg-session", time: "reg-time", timeOut: "reg-time-out", reason: "reg-reason" };
// AT1: the form's fields as a day fix, and the day fix's field names back to the form's
const asDayFix = (m) => ({ date: m.date, kind: m.issue, checkIn: m.issue === "missed-check-out" ? "" : m.time, checkOut: m.issue === "missed-check-out" ? m.time : m.issue === "missed-both" ? m.timeOut : "", reason: m.reason, session: m.session ?? "0" });
const formField = (f, issue) => (f === "kind" ? "issue" : f === "checkIn" ? "time" : f === "checkOut" ? (issue === "missed-both" ? "timeOut" : "time") : f);

export default function MyAttendance() {
  const { userId } = useSession();
  const canFix = useCan("attendance:regularize");
  const showToast = useToast();
  const confirm = useConfirm();
  const today = todayIso();
  const months = [];
  for (let i = 0, y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)); i <= MONTHS_BACK; i++) { months.push([y, m]); m -= 1; if (m === 0) { m = 12; y -= 1; } }
  const [[year, month], setMonth] = useState(months[0]);
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState(null);   // the form while open
  const [error, setError] = useState(null);   // { field, message }
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const d = useData(() => ({ summary: shiftMonthFor(userId, year, month), late: latePolicy(), requests: regularizationsFor(userId), user: getUser(userId), stamps: stampsBy(), ot: otMonth(userId, year, month) }), [userId, year, month]);

  const on = useRef({});
  on.current.cancel = async (id, date) => {
    if (!(await confirm({ message: `Cancel your correction request for ${formatDay(date)}?`, confirmLabel: "Cancel request", cancelLabel: "Keep it", danger: true }))) return;
    const result = isDayFix(getRegularization(id)) ? cancelDayFix(userId, id) : cancelRegularization(id, userId);
    if (result.ok) showToast("Correction request cancelled.", "success");
    else showToast("Couldn't cancel the request. It may already have been decided.", "danger");
    bump();
  };
  on.current.open = (date = "", issue = "") => {
    setError(null); setModal({ ...EMPTY_FORM, date, issue });
    setTimeout(() => document.getElementById(date ? (issue ? "reg-time" : "reg-issue") : "reg-date")?.focus());
  };
  const sentTo = () => {
    const manager = getUser(managerFor(userId));
    return manager ? `${manager.name} (HR can decide too)` : "HR or an Admin";
  };
  const submit = (e) => {
    e.preventDefault();
    const result = requestDayFix(userId, asDayFix(modal));
    if (!result.ok) {
      const field = formField(result.field, modal.issue);
      if (FIELD_ID[field]) { setError({ field, message: result.error }); document.getElementById(FIELD_ID[field])?.focus(); }
      else if (result.error) { setError({ field: "date", message: result.error }); document.getElementById(FIELD_ID.date)?.focus(); }
      else showToast("Couldn't send the request. Please try again.", "danger");
      return;
    }
    setModal(null);
    showToast(`Fix request sent to ${sentTo().replace(" (HR can decide too)", "")}.`, "success");
    const [y, m] = result.record.date.split("-").map(Number);
    if (months.some(([a, b]) => a === y && b === m)) setMonth([y, m]);
    bump();
  };

  const built = useRef({ deps: [], map: new Map() });   // Round B: the daily log's cells, built once per month, data and permission
  if (!d.summary) return <Frame page={PAGE}><div /></Frame>;
  const { summary } = d;
  // stats (my-attendance.js renderStats)
  const done = soFar(summary.days, today);
  const isCurrent = today.slice(0, 7) === `${year}-${pad(month)}`;
  const s0 = !done.length
    ? ["–", isCurrent && summary.workingDaysLeft ? `${plural(summary.workingDaysLeft, "working day", "working days")} left` : "No attendance recorded"]
    : [`${summary.daysWorked} / ${done.length}`, isCurrent ? `${plural(summary.workingDaysLeft, "working day", "working days")} left` : "Working days in the month"];
  // SH1: from the shift rules month the late-mark rule is the setting's (on by default, every 3rd; SH1b); before it, the old every 3rd
  const shiftRules = summary.rules === "shift";
  const every = shiftRules ? d.late.every : R.penaltyEvery;
  const penalised = !shiftRules || d.late.on;
  const left = every - (summary.lateMarks % every);
  const s1 = [String(summary.lateMarks), !penalised ? "Late marks don't cost pay" : summary.penaltyHalfDays ? `${plural(summary.penaltyHalfDays, "half day", "half days")} this month; ${left} more before the next` : `${left} more before a half day`];
  const s2 = [summary.averageMinutes === null ? "–" : hoursText(summary.averageMinutes), `Target is ${R.fullDayMinutes / 60}h`];
  const inMonth = d.requests.filter((r) => r.date.startsWith(`${year}-${pad(month)}-`)).sort((a, b) => b.appliedOn.localeCompare(a.appliedOn) || b.id.localeCompare(a.id, "en", { numeric: true }));
  const s3 = [String(inMonth.length), inMonth.length ? latestNote(inMonth[0]) : "None this month"];
  // a month with no logged day has no data (round 9b, as rer's renderStats): every stat "–" and the message
  const allLogDays = summary.days.filter((x) => x.date <= today && !isOffOrEmpty(x)).reverse();
  const stampOf = (x) => d.stamps.get(stampKey(userId, x.date)) ?? null;
  const flaggedCount = allLogDays.filter((x) => stampOf(x)?.flagged).length;
  const logDays = flaggedOnly ? allLogDays.filter((x) => stampOf(x)?.flagged) : allLogDays;
  const noData = !allLogDays.length;
  const stats = [["Days present", ...s0], ["Late marks", ...s1], ["Average hours", ...s2], ["Correction requests", ...s3]]
    .map(([label, value, note]) => (noData ? [label, "–", NO_DATA] : [label, value, note]));
  // calendar
  const lead = (new Date(dayNumber(summary.days[0].date) * 86400000).getUTCDay() + 6) % 7;
  const cells = [...Array(lead).fill(null), ...summary.days];
  while (cells.length % 7) cells.push(null);
  // summary, alert
  const chart = monthAttendanceChart(done.map(forChart));
  const counts = valuesOf(chart, "Days");
  const alert = summary.lateMarks && !penalised ? `You have ${plural(summary.lateMarks, "late mark", "late marks")} this month. Late marks don't cost pay under the shift rules.` : summary.lateMarks
    ? `You have ${plural(summary.lateMarks, "late mark", "late marks")} this month. Every ${ordinal(every)} late mark counts as half a day.${summary.penaltyHalfDays ? ` That's ${plural(summary.penaltyHalfDays, "half day", "half days")} this month.` : ` ${left === 1 ? "The next one" : `${left} more`} would count as half a day.`} Each half day is taken from your pay, not your leave balance, when payroll is processed.`
    : null;
  // log (Round B: on the shared Table; each row's cells are still the old helpers' (logRow), drawn into the Table's own cells)
  const deps = [d, year, month, canFix, today];
  if (deps.some((x, i) => x !== built.current.deps[i])) built.current = { deps, map: new Map() };
  const cellsOf = (x) => {
    let c = built.current.map.get(x.date);
    if (!c) { c = [...logRow(x, today, on, canFix, stampOf(x), d.ot.get(x.date)).children]; built.current.map.set(x.date, c); }
    return c;
  };
  const logColumns = LOG_HEADS.map(([label, key, extra], i) => ({ key, label, ...extra,
    cellProps: (x) => ({ className: cellsOf(x)[i].className || undefined }),
    render: (x) => <DomCell td={cellsOf(x)[i]} />, csv: (x) => cellsOf(x)[i].textContent.replace(/\s+/g, " ").trim() }));
  const minDate = new Date((dayNumber(today) - R.requestWindowDays) * 86400000).toISOString().slice(0, 10);
  const fieldError = (name) => (error?.field === name ? <span className="form-error" id={`${FIELD_ID[name]}-error`}>{error.message}</span> : null);
  const set = (name) => (e) => { setModal({ ...modal, [name]: e.target.value }); setError(null); };
  // CV1: the shift on the chosen date, and for a night shift's missed check-out the next-morning wording
  const ctx = modal?.date ? correctionContext(userId, modal.date, modal.time) : null;
  const nightOut = Boolean(ctx?.crossesMidnight && modal?.issue === "missed-check-out");

  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>My attendance</h1>
          <p className="page-header__subtitle">Your punches, late marks and working hours</p>
          <PolicyLink policyKey="attendance-wfh" place="head" />
        </div>
        <div className="page-header__actions">
          <Select className="select select--sm" id="month-select" aria-label="Choose month" value={`${year}-${pad(month)}`}
            onChange={(e) => { setMonth(e.target.value.split("-").map(Number)); setPage(1); }}>
            {months.map(([y, m]) => <option key={`${y}-${m}`} value={`${y}-${pad(m)}`}>{`${monthName(m)} ${y}`}</option>)}
          </Select>
          <button className="btn" type="button" id="request-btn" data-permission="attendance:regularize" hidden={!canFix || undefined} onClick={() => on.current.open()}>Request regularization</button>
        </div>
      </div>
      <div className="stack">
        <ShiftLine userId={userId} />
        <StatStrip label="Key numbers">
          {stats.map(([label, value, note], i) => <StatCard key={label} icon={ICONS[i]} tone={TONES[i]} label={label} value={value} note={note} hidden={false} />)}
        </StatStrip>
        <div className="grid grid-main-aside">
          <section className="card" id="attendance-calendar">
            <div className="card__header">
              <h3 className="card__title">{`${monthName(month)} ${year}`}</h3>
              <span className="card__meta">Monday to Sunday</span>
            </div>
            <div className="card__body">
              <div className="calendar__grid">
                {DOW.map((x) => <div className="calendar__dow" key={x}>{x}</div>)}
                {cells.map((day, i) => {
                  if (!day) return <div className="calendar__day calendar__day--empty" key={`e${i}`} />;
                  const [kind, tag] = cellLook(day, today);
                  return (
                    <div key={day.date} className={`calendar__day calendar__day--${kind}${day.date === today ? " calendar__day--today" : ""}`} data-date={day.date}>
                      <span className="calendar__date">{String(Number(day.date.slice(8)))}</span>
                      {tag && <span className={`calendar__tag${day.status === "on-site" ? " calendar__tag--clamp" : ""}`} title={tag}>{tag}</span>}
                    </div>
                  );
                })}
              </div>
              <div className="calendar__legend">
                <span className="is-present">On time</span><span className="is-late">Late</span><span className="is-absent">Absent</span><span className="is-leave">On leave</span>
                <span className="is-holiday">Holiday</span><span className="is-present">On-site</span><span className="is-off">{summary.rules === "shift" ? "Weekly off" : "Weekend"}</span><span style={{ "--c": "var(--color-text-muted)" }}>No record</span>
              </div>
            </div>
          </section>
          <aside className="stack">
            <section className="card" id="month-summary">
              <div className="card__header">
                <h3 className="card__title">Month summary</h3>
                <span className="card__meta">{`${plural(chart.total, "working day", "working days")} so far`}</span>
              </div>
              <div className="card__body"><DonutList id="month-bars" chart={{ ...chart, labels: chart.labels.map((st) => SUMMARY_LABEL[st]) }} label="Your working days this month, by how they went" labelHeader="Day"
                caption="working days" emptyTitle="No working days yet" emptyNext="Your days appear here as the month goes on." /></div>
            </section>
            <div className="alert alert--warning" id="late-alert" hidden={!alert || undefined}>{alert}</div>
          </aside>
        </div>
        {/* CH2: six months at a glance, the person's own days */}
        <ChartCard id="attendance-heat-card" title="Last 6 months" subtitle="Each square is a day; pick one to read it" period="6 months">
          <HeatGrid id="attendance-heat" label="Your attendance, month by day, the last 6 months" months={myAttendanceHeat(userId, today)} kinds={ATTENDANCE_KINDS} />
        </ChartCard>
        <section className="card" id="daily-log">
          <div className="card__header">
            <h3 className="card__title">Daily log</h3>
            <span className="card__meta">{`${monthName(month)}, ${plural(allLogDays.length, "working day", "working days")} so far`}</span>
            <label className="ds-check" htmlFor="log-flagged"><input type="checkbox" id="log-flagged" checked={flaggedOnly} onChange={(e) => { setFlaggedOnly(e.target.checked); setPage(1); }} />{`Flagged only (${flaggedCount})`}</label>
          </div>
          <Table bare tableClass="table table--tight" filterKey="my-attendance-log" exportName="my-attendance" exportTitle={`My attendance, ${monthName(month)} ${year}`}
            columns={logColumns} rows={logDays} rowKey={(x) => x.date} rowProps={(x) => ({ "data-date": x.date, "data-day-status": x.status ?? "" })} pageSize={PAGE_SIZE} page={page} onPageChange={setPage}
            empty={flaggedOnly && allLogDays.length ? "No flagged days this month." : NO_DATA} />
        </section>
      </div>

      <Modal open={Boolean(modal)} onClose={() => setModal(null)} id="regularize-modal" title="Request regularization"
        desc="Ask for a missed or wrong punch to be fixed. Your manager decides; HR can too."
        footer={<><button className="btn" type="button" data-modal-close onClick={() => setModal(null)}>Cancel</button><button className="btn btn--primary" type="submit" form="regularize-form">Send request</button></>}>
        {modal && (
          <form id="regularize-form" noValidate onSubmit={submit}>
            <div className="form">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label form-label--required" htmlFor="reg-date">Date</label>
                  <DateInput className="input" id="reg-date" type="date" required min={minDate} max={today} value={modal.date} onChange={set("date")} aria-describedby={error?.field === "date" ? "reg-date-error" : undefined} />
                  {ctx && <span className="form-hint" id="reg-shift">{`Shift that day: ${ctx.shiftName}, ${ctx.start} to ${ctx.end}${ctx.crossesMidnight ? " (next morning)" : ""}`}</span>}
                  {fieldError("date")}
                </div>
                <div className="form-field">
                  <label className="form-label form-label--required" htmlFor="reg-issue">What went wrong?</label>
                  <Select className="select" id="reg-issue" required value={modal.issue} onChange={set("issue")} aria-describedby={error?.field === "issue" ? "reg-issue-error" : undefined}>
                    <option value="">Select</option><option value="late-arrival">Late arrival (wrong check-in time)</option><option value="missed-check-in">Missed check-in</option><option value="missed-check-out">Missed check-out</option><option value="missed-both">Missed check-in and check-out</option>
                  </Select>
                  {fieldError("issue")}
                </div>
                {modal.issue === "late-arrival" && modal.date && sessionChoices(userId, modal.date).length > 1 && (   /* CI2 */
                  <div className="form-field">
                    <label className="form-label form-label--required" htmlFor="reg-session">Which check-in?</label>
                    <Select className="select" id="reg-session" value={modal.session} onChange={set("session")} aria-describedby={error?.field === "session" ? "reg-session-error" : undefined}>
                      {sessionChoices(userId, modal.date).map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </Select>
                    {fieldError("session")}
                  </div>
                )}
                <div className="form-field">
                  <label className="form-label form-label--required" htmlFor="reg-time">{modal.issue === "missed-both" ? "Check-in time" : "Correct time"}</label>
                  <input className="input" id="reg-time" type="time" required value={modal.time} onChange={set("time")} aria-describedby={error?.field === "time" ? "reg-time-error" : undefined} />
                  {nightOut && <span className="form-hint" id="reg-next-day">{`${ctx.nextDay ? "Next day: " : ""}a night shift's check-out is the next morning; it can be added up to ${ctx.until}.`}</span>}
                  {fieldError("time")}
                </div>
                {modal.issue === "missed-both" && (
                  <div className="form-field">
                    <label className="form-label form-label--required" htmlFor="reg-time-out">Check-out time</label>
                    <input className="input" id="reg-time-out" type="time" required value={modal.timeOut} onChange={set("timeOut")} aria-describedby={error?.field === "timeOut" ? "reg-time-out-error" : undefined} />
                    {fieldError("timeOut")}
                  </div>
                )}
                <div className="form-field">
                  <label className="form-label" htmlFor="reg-manager">Sent to</label>
                  <input className="input" id="reg-manager" type="text" value={sentTo()} disabled readOnly />
                </div>
                <div className="form-field form-field--full">
                  <label className="form-label form-label--required" htmlFor="reg-reason">Reason</label>
                  <textarea className="textarea" id="reg-reason" placeholder="Explain briefly so HR can decide quickly" required value={modal.reason} onChange={set("reason")} aria-describedby={error?.field === "reason" ? "reg-reason-error" : undefined} />
                  <span className="form-hint">Requests must be sent within 7 days of the date.</span>
                  {fieldError("reason")}
                </div>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </Frame>
  );
}
