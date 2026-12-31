// Team attendance (pages/attendance/team-attendance.html + assets/js/pages/team-attendance.js), ported: a date (today or
// earlier; a future one refused with the old toast), the stats, the All / Present / Late / On leave / Absent tabs with their
// counts, search by name, department, the Employee sort, 10 a page, the week's dots, Export (none for a manager's team, as
// ruled), attendance by department, who needs attention with Message, and the Regularization link's pending count. Admin and
// HR see everyone; a manager sees their direct reports (data/reporting.js teamScope).
// L3: a Place column (where each check-in came from), a Flagged badge beside the status, and a Flagged filter.
// L4: Export writes Place as words ("Head office, 40 m; out: Permanent home, 30 m", "" when not recorded), Status without the
// flag, and a Flagged column after it. The file is made from a copy of the table with that extra column, by
// the same exporter (csv-export.js), so the page's own table, its phone cards and its look don't change.
// L5: the Flagged cell gives the reason ("Yes: checked out from a different place"; data/stamps.js flaggedCell), "No" otherwise.
// SH1: each day is read by the person's shift (data/shift-days.js; before the shift rules start, the old day exactly): a Shift
// and an Overtime column, Short leave / Weekly off / Incomplete, filters by shift and by office, HR's "Complete day" on an
// incomplete day, and "Swap shift" (HR and the Admin for anyone, a manager for a direct report, one date).
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { can } from "../../../assets/js/core/rbac.js";
import { getAllUsers, getAllDepartments } from "../../../assets/js/data/store.js";
import { isValidDate } from "../../../assets/js/data/holidays.js";
import { allRequests } from "../../../assets/js/data/leave-store.js";
import { teamWeekFor, summaryFor, pendingRegularizations, recordsStart } from "../../../assets/js/data/attendance-store.js";
import { stampsBy, stampKey, flaggedCell } from "../data/stamps.js";
import { placeNode, flagNode } from "../ui/attendance.jsx";
import { AWAY_LABEL, awayText } from "../data/stamps.js";   // FIN (C17)
import { teamScope } from "../../../assets/js/data/reporting.js";
import { profileLinkable } from "../../../assets/js/data/employee-record.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { csvColumns, csvValue, exportTableAsCsv } from "../../../assets/js/ui/csv-export.js";
import { placeLabel } from "../data/stamps.js";
import { el, weekdayName, todayIso, formatDay, initials, avatarClass, departmentName, shortDate, plural, personCell, showReason } from "../../../assets/js/ui/leave-view.js";
import { dayBadge, presentNote, checkInCell, hoursCell } from "../../../assets/js/ui/attendance-view.js";
import { departmentPresenceChart, valuesOf } from "../../../assets/js/data/chart-data.js";
import Frame from "../ui/Frame.jsx";
import Nodes from "../ui/Nodes.jsx";
import { usePhone } from "../ui/phone.jsx";
import Pagination from "../ui/Pagination.jsx";
import { useToast } from "../ui/Toast.jsx";
import { StatStrip, StatCard } from "../components/Basics.jsx";
import { NO_DATA } from "../components/Charts.jsx";
import { ModernBars } from "../components/charts/Charts.jsx";   // Round C, block 3
import { useData, useSession, useCan } from "../data/hooks.js";
import { pageUrl } from "../routes.js";
import { useUrlFollow } from "../components/TileLink.jsx";   // QA-FIX2: ?tab= (a stat tile's view)
import { shiftTeamFor, shiftRangeFor } from "../../../assets/js/data/shift-days.js";
import { shiftRulesApply } from "../../../assets/js/data/shift-settings.js";
import { getShifts } from "../../../assets/js/data/shifts-store.js";
import { maySwap } from "../../../assets/js/data/shift-assignments.js";
import { getOffices, officeIdOf } from "../../../assets/js/data/offices-store.js";
import { summaryOfDays } from "../../../assets/js/data/attendance-store.js";
import { statusNodes, shiftCell, otCell, SwapShiftModal, CompleteDayModal } from "../ui/shifts.jsx";
import { PlacesReview } from "../ui/places.jsx";   // CI2: new locations to check
import { overtimeFor } from "../../../assets/js/data/overtime.js";   // RS1: overtime by region, the day's flags
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { otRegionCell, flagChips, OT_CSV_HEADERS, otCsv } from "../ui/overtime.js";
import { withSessions } from "../ui/sessionsList.js";   // CI2: a day's sessions in the Hours cell
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import DateInput from "../ui/DateInput.jsx";   // POLISH-1 (D13): the one date field
import { emptyNode } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

csvColumns("team-attendance", { Employee: { split: "Employee ID" } });   // Round Data export part 2

const PAGE = "attendance/team-attendance.html";
const PAGE_SIZE = 10;
const WEEK = {
  present: ["p", "P", "present"], late: ["l", "L", "late"], "half-day": ["hd", "HD", "half day"], absent: ["a", "A", "absent"], "on-leave": ["lv", "LV", "on leave"],
  holiday: ["hol", "HOL", "holiday"], weekend: ["nd", "W", "weekend"], "not-yet": ["ny", "NY", "not in yet"], "no-data": ["nd", "ND", "no data"],
  "not-joined": ["nd", "NJ", "not yet joined"], left: ["nd", "AL", "after leaving"],
  "short-leave": ["hd", "SL", "short leave"], "weekly-off": ["nd", "WO", "weekly off"],   // SH1
  "on-site": ["p", "V", "on a visit"], "visit-planned": ["ny", "VN", "visit not started"],   // CV1
};
const weekPart = (day) => WEEK[day.status] ?? ["nd", "?", day.status];
const NO_RECORD = ["no-data", "not-joined", "left"];
const isPresent = (day) => ["present", "late", "half-day", "short-leave", "on-site"].includes(day.status);
const isAbsent = (day) => day.status === "absent" || day.overdue;
const isMissing = (day) => !day.checkIn && isAbsent(day);
// QA-FIX2: exceptions (late or absent, the HR dashboard's tile) is a view a link opens, not a tab of its own
// RD1: not in yet (the Admin home's Not in yet card and chip) is a view too: due today, no check-in, not on leave
const TABS = { exceptions: (day) => day.status === "late" || day.status === "absent", "not-in": (day) => !day.checkIn && (day.status === "not-yet" || isAbsent(day)), all: () => true, present: isPresent, late: (day) => day.status === "late", "on-leave": (day) => day.status === "on-leave", "on-site": (day) => Boolean(day.onSite), absent: isAbsent };
const TAB_LABELS = [["all", "All"], ["present", "Present"], ["late", "Late"], ["on-site", "On a visit"], ["on-leave", "On leave"], ["absent", "Absent"]];   // CV1: On a visit
const ICONS = {
  present: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6", 2], late: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", 3],
  "on-leave": ["M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", 1], absent: ["M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0", 4],
};

function weekCell(week) {
  const td = el("td");
  const strip = el("span", "week");
  strip.setAttribute("role", "img");
  strip.setAttribute("aria-label", week.map((d) => `${weekdayName(d.date)} ${weekPart(d)[2]}`).join(", "));
  week.forEach((d) => { const [suffix, , words] = weekPart(d); const dot = el("i", `week__day week__day--${suffix}`); dot.title = `${shortDate(d.date)}: ${words}`; strip.append(dot); });
  strip.append(el("span", "sr-only", week.map((d) => weekPart(d)[1]).join(",")));
  td.append(strip);
  return td;
}
// The Place column's words in the file (L4).
function placeWords(stamp) {
  const words = (place, distance) => `${placeLabel(place)}${distance ? `, ${distance}` : ""}`;
  if (!stamp?.inPlace && !stamp?.outPlace) return "";
  const first = stamp.inPlace ? words(stamp.inPlace, stamp.inDistance) : words(stamp.outPlace, stamp.outDistance);
  return stamp.inPlace && stamp.outPlace && stamp.outPlace !== stamp.inPlace ? `${first}; out: ${words(stamp.outPlace, stamp.outDistance)}` : first;
}
// SH1: the summary counts a short leave as present (like a half day) and a weekly off as off
const forSummary = (day) => (day.status === "short-leave" ? { ...day, status: "half-day" } : day.status === "weekly-off" ? { ...day, status: "weekend" } : day.status === "on-site" ? { ...day, status: "present" } : day.status === "visit-planned" ? { ...day, status: "not-yet", overdue: false } : day);   // CV1: a visit day is present; one not started is not in yet
function row(r, on) {
  const tr = el("tr");
  const status = el("td");
  const [badge, ...more] = statusNodes(r.day);
  status.append(badge, ...more);
  showReason(badge, badge.title);
  if (on?.current?.complete && r.day.onSite && r.day.incomplete && r.day.visit?.id) {   // CV1b: a visit day is completed on the visit's own page
    const a = el("a", "btn btn--sm", "Complete visit day");
    a.href = pageUrl(`visits/visit.html?id=${encodeURIComponent(r.day.visit.id)}`); a.dataset.route = "";
    a.setAttribute("aria-label", `Complete ${r.user?.name ?? r.day.userId}'s visit day`);
    status.append(" ", a);
  } else if (on?.current?.complete && r.day.incomplete && r.day.rules === "shift") {
    const fix = el("button", "btn btn--sm", "Complete day");
    fix.type = "button";
    fix.setAttribute("aria-label", `Complete ${r.user?.name ?? r.day.userId}'s day`);
    fix.addEventListener("click", () => on.current.complete(r.day));
    status.append(" ", fix);
  }
  if (r.stamp?.flagged) { status.append(" ", flagNode(r.stamp.reasons)); csvValue(status, badge.textContent); }
  if (r.stamp?.away && on) { const s = el("span", "badge badge--warning badge--square fin-away", AWAY_LABEL); s.title = awayText(r.stamp.away); s.dataset.away = String(r.stamp.away.metresApart); status.append(" ", s); }   // FIN (C17)
  // RS1: the flags and the overtime by region on screen; the export's row (on null) keeps its Status words and SH1's Overtime, and gets
  // the region values as new trailing columns (exportFile)
  const chips = on ? flagChips(r.ot?.flags) : null;
  if (chips) status.append(" ", chips);
  const place = csvValue(el("td"), placeWords(r.stamp));
  place.append(placeNode(r.stamp));
  const who = personCell(r.day.userId, r.user, r.day.userId);
  // E1b: the name opens the person's profile for HR / Admin and for their manager (direct reports only)
  if (profileLinkable(getCurrentUserId(), r.day.userId)) {
    const name = who.querySelector(".table__user-name");
    const a = el("a", "table__user-name", name.textContent);
    a.href = pageUrl(`users/user-profile.html?id=${encodeURIComponent(r.day.userId)}`);
    a.dataset.route = "";
    name.replaceWith(a);
  }
  // CI2: a day of several sessions: the first check-in with the last check-out under it (the CSV keeps the first check-in), the sessions under the hours
  const inCell = checkInCell(r.day);
  if (r.day.sessions?.length > 1 && r.day.checkOut) { csvValue(inCell, r.day.checkIn); inCell.append(el("span", "table__user-sub", `last out ${r.day.checkOut}`)); }
  tr.append(who, el("td", "", departmentName(r.user?.department)), shiftCell(r.day), inCell, place, withSessions(hoursCell(r.day), r.day), on ? otRegionCell(r.ot) : otCell(r.day), weekCell(r.week), status);
  return tr;
}
function emptyRow(text) { const td = el("td", "text-muted"); td.append(emptyNode(text, "", "div")); td.colSpan = 9; const tr = el("tr"); tr.append(td); return tr; }
function attentionNote(day, pendingLeave) {
  if (day.regularization?.status === "pending" && day.regularization.issue === "missed-check-in") return "correction pending";
  if (pendingLeave.has(day.userId)) return "leave request pending";
  return "no check-in or leave request";
}
function attentionItems(rows, summary, date, today) {
  const pendingLeave = new Set(allRequests().filter((r) => r.status === "pending" && r.type !== "wfh" && r.from <= date && date <= r.to).map((r) => r.userId));
  const people = rows.filter((r) => isMissing(r.day));
  if (!people.length) {
    const item = el("div", "list__item"); const content = el("div", "list__content");
    content.append(el("span", "list__sub", summary.expected ? "Everyone is accounted for." : "Nobody is expected at work on this date."));
    item.append(content); return [item];
  }
  return people.map((r) => {
    const item = el("div", "list__item");
    const content = el("div", "list__content");
    content.append(el("span", "list__title", r.user?.name ?? r.day.userId), el("span", "list__sub", `${departmentName(r.user?.department)}, ${attentionNote(r.day, pendingLeave)}`));
    item.append(el("div", avatarClass(r.day.userId), initials(r.user?.name)), content);
    if (r.user?.email) {
      const link = el("a", "btn btn--sm", "Message");
      link.href = `mailto:${r.user.email}?subject=${encodeURIComponent(`Attendance on ${formatDay(date, date.slice(0, 4) !== today.slice(0, 4))}`)}`;
      link.setAttribute("aria-label", `Message ${r.user.name}`);
      item.append(link);
    }
    return item;
  });
}

export default function TeamAttendance() {
  const { userId, role } = useSession();
  const canExport = useCan("reports:export"), canApprove = useCan("attendance:approve"), canAll = useCan("attendance:view-all");
  const showToast = useToast();
  const today = todayIso();
  const [date, setDate] = useState(today);
  const [dateField, setDateField] = useState(today);
  const [tab, setTab] = useState("all");
  useUrlFollow("tab", (v) => { if (Object.hasOwn(TABS, v)) { setTab(v); setPage(1); } });
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [flag, setFlag] = useState("");
  const [shiftF, setShiftF] = useState("");
  const [office, setOffice] = useState("");
  const [swapping, setSwapping] = useState(false);
  const [completing, setCompleting] = useState(null);
  const canComplete = useCan("attendance:approve") && canAll;
  const on = useRef({});
  on.current.complete = canComplete ? (day) => setCompleting(day) : null;
  const [ascending, setAscending] = useState(true);
  const [page, setPage] = useState(1);
  const phone = usePhone();   // "Sort by" before the sortable heading on a phone, as ui/phone.js (round 9b)
  const start = recordsStart();   // the first day with data: the date input's min (round 9b, as rer)
  const scope = useMemo(() => teamScope(userId, can("attendance:view-all")), [userId, role?.key, canAll]);   // eslint-disable-line react-hooks/exhaustive-deps

  const d = useData(() => {
    const people = new Map(getAllUsers().map((u) => [u.id, u]));
    const stamps = stampsBy();
    // SH1: the date's days by each person's shift; the week too once any of it is under the shift rules
    const shiftDays = new Map(shiftTeamFor(date).map((x) => [x.userId, x]));
    const now = officeNow();   // RS1
    const rows = teamWeekFor(date).filter(({ day }) => scope === null || scope.has(day.userId)).map(({ day, week }) => {
      const sday = shiftDays.get(day.userId) ?? day;
      const sweek = shiftRulesApply(week.at(-1).date) ? shiftRangeFor(day.userId, week[0].date, week.at(-1).date) ?? week : week;
      return { day: sday, week: sweek, user: people.get(day.userId), stamp: stamps.get(stampKey(day.userId, date)) ?? null, office: officeIdOf(day.userId), ot: overtimeFor(day.userId, date, { now }) };   // RS1: ot
    });
    const summary = { ...summaryOfDays(date, rows.map((r) => forSummary(r.day))), conflicts: summaryFor(date, scope).conflicts };
    const chartRows = rows.map((r) => ({ ...r, day: forSummary(r.day) }));
    const swappable = getAllUsers().filter((u) => u.status !== "inactive" && maySwap(userId, u.id)).sort((a, b) => a.name.localeCompare(b.name));
    return { rows, summary, chart: departmentPresenceChart(date, chartRows, scope), departments: getAllDepartments(), regCount: canApprove ? pendingRegularizations(userId, role?.key).length : 0,
      shifts: getShifts({ includeInactive: true }), offices: getOffices().filter((o) => o.active !== false), swappable };
  }, [date, scope, userId, role?.key, canApprove]);

  // the table (team-attendance.js renderTable)
  const query = search.trim().toLowerCase();
  // a date with no data (round 9b, as rer): people, but nobody's day has a record; it lists nobody and one row says so
  const noData = d.rows.length > 0 && d.rows.every((r) => NO_RECORD.includes(r.day.status));
  const narrowed = (noData ? [] : d.rows).filter((r) => (!dept || r.user?.department === dept) && (!flag || (flag === "away" ? Boolean(r.stamp?.away) : r.stamp?.flagged)) && (!shiftF || r.day.shiftId === shiftF) && (!office || r.office === office) && (!query || (r.user?.name ?? "").toLowerCase().includes(query)));
  const byName = (a, b) => (a.user?.name ?? "").localeCompare(b.user?.name ?? "") || a.day.userId.localeCompare(b.day.userId);
  const shown = narrowed.filter((r) => TABS[tab](r.day)).sort((a, b) => (ascending ? byName(a, b) : byName(b, a)));
  const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(Math.max(1, page), totalPages);
  const pageRows = shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  let empty = "Nobody matches these filters.";
  if (!d.rows.length) empty = "No active employees.";
  else if (!search.trim() && !dept && !flag && !shiftF && !office) empty = "Nobody in this group on this date.";
  // the stats
  const s = d.summary;
  const absent = s.absent + s.overdue, waiting = s.notYet - s.overdue;
  let absentNote = "No check-in or approved leave";
  if (s.overdue) absentNote = `Includes ${s.overdue} overdue${waiting ? `; ${waiting} more not in yet` : ""}`;
  else if (waiting) absentNote = `${plural(waiting, "person", "people")} not in yet, not counted`;
  const [rate, present, expected] = ["Rate", "Present", "Expected"].map((name) => valuesOf(d.chart, name));
  const attention = d.rows.filter((r) => isMissing(r.day)).length;

  // Export (L4): a copy of the table's headings and every filtered row, with the Flagged column added after Status.
  const exportFile = () => {
    const live = document.querySelector('table[data-export-name="team-attendance"]');
    const copy = live.cloneNode(false);
    const head = live.tHead.cloneNode(true);
    head.rows[head.rows.length - 1].append(el("th", "", "Flagged"), ...OT_CSV_HEADERS.map((h) => el("th", "", h)));   // RS1: new trailing columns
    const body = el("tbody");
    for (const r of shown) { const tr = row(r, null); tr.append(el("td", "", flaggedCell(r.stamp)), ...otCsv(r.ot).map((v) => el("td", "", v))); body.append(tr); }
    copy.append(head, body);
    exportTableAsCsv(copy, "team-attendance");
  };

  const pick = (picked) => {
    setDateField(picked);
    if (picked === date) return;
    if (!isValidDate(picked) || picked > today) {
      setDateField(date);
      if (picked > today) showToast("Attendance can't be shown for a future date. Pick today or an earlier date.", "warning");
      return;
    }
    setDate(picked); setPage(1);
  };

  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>Team attendance</h1>
          <p className="page-header__subtitle">Who is in, late, on leave or absent</p>
        </div>
        <div className="page-header__actions">
          <DateInput className="input input--sm" id="team-date" type="date" aria-label="Choose date" style={{ width: "auto" }} min={start && start <= today ? start : undefined} max={today} value={dateField} onChange={(e) => pick(e.target.value)} />
          <Link className="btn" id="team-reg-link" to={pageUrl("attendance/regularization.html")} data-permission="attendance:approve" hidden={!canApprove || undefined}>
            Regularization{d.regCount ? <>{" "}<span className="badge badge--count">{String(d.regCount)}<span className="sr-only"> pending</span></span></> : null}
          </Link>
          {d.swappable.length > 0 && <button className="btn" type="button" id="swap-shift-open" onClick={() => setSwapping(true)}>Swap shift</button>}
          {scope === null && <button className="btn btn--primary" type="button" data-permission="reports:export" hidden={!canExport || undefined} data-export onClick={exportFile}>Export</button>}
        </div>
      </div>
      <div className="stack">
        <StatStrip label="Key numbers">
          {[["present", "Present", s.present, presentNote(s, d.rows.map((r) => r.day)), ""], ["late", "Late arrivals", s.late, "Included in present", ""],
            ["on-leave", "On leave", s.onLeave, "Not counted in expected", ""], ["absent", "Absent", absent, absentNote, /overdue/.test(absentNote ?? "") ? "bad" : absent ? "down" : ""]].map(([key, label, value, note, tone]) => (
            noData
              ? <StatCard key={key} id={key} icon={ICONS[key][0]} tone={ICONS[key][1]} label={label} value="–" note={NO_DATA} />
              : <StatCard key={key} id={key} icon={ICONS[key][0]} tone={ICONS[key][1]} label={label} value={String(value)} note={note} noteTone={tone} to={`${pageUrl("attendance/team-attendance.html")}?tab=${key}`} />
          ))}
        </StatStrip>
        <PlacesReview />
        <div className="stack">   {/* SH1: the table (now 9 columns) takes the full width; the side cards go below it */}
          <section className="card">
            <div className="table__toolbar">
              <div className="tabs tabs--pill" role="tablist">
                {TAB_LABELS.map(([key, label]) => (
                  <button key={key} className={`tabs__tab${tab === key ? " is-active" : ""}`} type="button" role="tab" data-tab={key} onClick={() => { setTab(key); setPage(1); }}>
                    {`${label} `}<span className="badge badge--count">{String(narrowed.filter((r) => TABS[key](r.day)).length)}</span>
                  </button>
                ))}
              </div>
              {tab === "exceptions" && <p className="ds-hint" id="team-view-note" role="status">Showing late arrivals and absences. <button className="btn btn--sm btn--ghost" type="button" onClick={() => { setTab("all"); setPage(1); }}>Show everyone</button></p>}
              {tab === "not-in" && <p className="ds-hint" id="team-view-note" role="status">Showing who is due today and not checked in yet. <button className="btn btn--sm btn--ghost" type="button" onClick={() => { setTab("all"); setPage(1); }}>Show everyone</button></p>}
              <div className="table__filters">
                <div className="input-group">
                  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  <input className="input input--sm input--search" id="team-search" type="search" placeholder="Search by name" aria-label="Search employees by name" data-table-filter="off"
                    value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
                </div>
                <Select className="select select--sm" id="team-dept" aria-label="Filter by department" value={dept} onChange={(e) => { setDept(e.target.value); setPage(1); }}>
                  <option value="">All departments</option>
                  {d.departments.map((x) => <option key={x.code} value={x.code}>{x.name}</option>)}
                </Select>
                <Select className="select select--sm" id="team-shift" aria-label="Filter by shift" value={shiftF} onChange={(e) => { setShiftF(e.target.value); setPage(1); }}>
                  <option value="">All shifts</option>
                  {d.shifts.filter((x) => x.active || d.rows.some((r) => r.day.shiftId === x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </Select>
                <Select className="select select--sm" id="team-office" aria-label="Filter by office" value={office} onChange={(e) => { setOffice(e.target.value); setPage(1); }}>
                  <option value="">All offices</option>
                  {d.offices.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                </Select>
                <Select className="select select--sm" id="team-flag" aria-label="Filter by flag" value={flag} onChange={(e) => { setFlag(e.target.value); setPage(1); }}>
                  <option value="">All check-ins</option>
                  <option value="flagged">{`Flagged only (${d.rows.filter((r) => r.stamp?.flagged).length})`}</option>
                  <option value="away">{`Checked out away (${d.rows.filter((r) => r.stamp?.away).length})`}</option>
                </Select>
              </div>
            </div>
            <div className="table-wrap">
              <table className="table table--team" data-export-name="team-attendance" data-export-exempt="the page's own Export writes it (the old exporter); filters are the page's own" data-filter-exempt="the page's own Export writes it (the old exporter); filters are the page's own">
                <thead>
                  <tr>
                    <th className="is-sortable" aria-sort={ascending ? "ascending" : "descending"}>{phone && <span className="table__sort-label" aria-hidden="true">Sort by</span>}<button className="sort-btn" id="team-sort" type="button" onClick={() => setAscending(!ascending)}>Employee <span aria-hidden="true">{ascending ? "▲" : "▼"}</span></button></th>
                    <th>Department</th><th>Shift</th><th>Check-in</th><th>Place</th><th className="table__num">Hours</th><th className="table__num">Overtime</th><th>This week</th><th>Status</th>
                  </tr>
                </thead>
                <Nodes as="tbody" id="team-rows" build={() => (pageRows.length ? pageRows.map((x) => row(x, on)) : [emptyRow(noData ? NO_DATA : empty)])} deps={[d, tab, search, dept, flag, shiftF, office, ascending, current, canComplete]} />
              </table>
            </div>
            <Pagination totalItems={shown.length} pageSize={PAGE_SIZE} currentPage={current} onPageChange={setPage} />
          </section>
          <aside className="team-aside">
            <section className="card">
              <div className="card__header">
                <h3 className="card__title">Attendance by department</h3>
                <span className="card__meta" id="team-dept-date">{d.chart.period.date === today ? "Today" : shortDate(d.chart.period.date)}</span>
              </div>
              <div className="card__body" id="team-dept-bars"><ModernBars id="team-dept-chart" horizontal labelHeader="Department" label="Attendance by department"
                chart={{ title: "Attendance by department", unit: "%", labels: d.chart.labels, empty: d.chart.empty, series: [{ name: "In", values: rate }],
                  notes: d.chart.labels.map((_, i) => (expected[i] ? `${present[i]} of ${expected[i]} expected are in` : "nobody expected")) }} /></div>
            </section>
            <section className="card">
              <div className="card__header">
                <h3 className="card__title">Needs attention</h3>
                <span className="card__meta" id="team-attention-count">{attention ? `${attention} ${attention === 1 ? "needs" : "need"} attention` : "None"}</span>
              </div>
              <Nodes className="list" id="team-attention" build={() => attentionItems(d.rows, d.summary, date, today)} deps={[d, date]} />
            </section>
            <div className="calendar__legend">
              <span className="is-present">Present</span><span className="is-late">Late</span><span className="is-half">Half day</span><span className="is-absent">Absent</span>
              <span className="is-leave">On leave</span><span className="is-holiday">Holiday</span><span className="is-not-yet">Not in yet</span><span style={{ "--c": "var(--color-border)" }}>No record</span>
            </div>
          </aside>
        </div>
      </div>
      {swapping && <SwapShiftModal open onClose={() => setSwapping(false)} people={d.swappable.map((u) => ({ id: u.id, name: u.name }))} />}
      {completing && <CompleteDayModal day={completing} onClose={() => setCompleting(null)} />}
    </Frame>
  );
}
