// AT1: Roster (/pages/attendance/roster.html), the app's own page, read-only, for shifts:view (everyone). People x days from the shift layer
// (data/roster.js): each day a colour-coded shift chip (its name and times), or the weekly off, a closed holiday, approved leave or a visit.
// A week (Monday to Sunday) or a month; back, forward and Today. Who appears is the data layer's rule: yourself and your team; a manager
// their reports; HR and the Admin everyone, with department, office and name filters. 25 people a page.
import { useState } from "react";
import { rosterFor, weekStart, monthDays, PAGE_SIZE } from "../../../assets/js/data/roster.js";
import { getShifts } from "../../../assets/js/data/shifts-store.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { getOffices } from "../../../assets/js/data/offices-store.js";
import { addDays } from "../../../assets/js/data/shift-engine.js";
import { clockWords } from "../../../assets/js/data/attendance-requests.js";
import { formatDay, todayIso, monthName } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import Pagination from "../ui/Pagination.jsx";
import { PageHeader } from "../components/Layout.jsx";
import { Segmented, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { useData, useSession } from "../data/hooks.js";
import { ROSTER } from "../routes.js";
import { mayOpenAttPage } from "../shell/attendanceAccess.js";
import "../design/at1.css";

// a shift's colour: the first three shifts take three of the area colours (green would read as teal beside General), any later one the neutral
const HUES = ["attendance", "approvals", "tasks"];
const hueOf = (ids, id) => HUES[ids.indexOf(id)] ?? "neutral";
const KIND_WORD = { off: "Off", holiday: "Holiday", leave: "Leave", visit: "Visit", none: "" };
const SHORT = { off: "–", holiday: "H", leave: "L", visit: "V", none: "" };   // the month's one-letter cells (the weekly off a dash: an "O" reads as a zero)
const initials = (name) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function Cell({ c, hue, compact }) {
  if (c.kind === "none") return <td className="rs-cell rs-cell--none"><span className="visually-hidden">{c.label}</span></td>;
  if (c.kind === "shift") {
    const words = `${c.label}, ${clockWords(c.start)} to ${clockWords(c.end)}${c.night ? " (next morning)" : ""}${c.swapped ? ", changed for this day" : ""}${c.halfLabel ? `; ${c.halfLabel}` : ""}`;
    return (
      <td className="rs-cell">
        <span className={`rs-chip${c.swapped ? " is-swapped" : ""}${c.half ? " is-half" : ""}`} data-dom={hue} title={words}>
          {compact ? <span aria-hidden="true">{c.label.slice(0, 1)}</span> : <><span className="rs-chip__name" aria-hidden="true">{c.label}</span><span className="rs-chip__time" aria-hidden="true">{c.start}</span></>}
          <span className="visually-hidden">{words}</span>
        </span>
      </td>
    );
  }
  const dom = { leave: "leave", holiday: "alert", visit: "it", off: "neutral" }[c.kind];
  return (
    <td className="rs-cell">
      <span className={`rs-chip rs-chip--${c.kind}`} data-dom={dom} title={c.label}>
        <span aria-hidden="true">{compact ? SHORT[c.kind] : KIND_WORD[c.kind]}</span><span className="visually-hidden">{c.label}</span>
      </span>
    </td>
  );
}

function Content() {
  const { userId } = useSession();
  const today = todayIso();
  const [view, setView] = useState("week");
  const [anchor, setAnchor] = useState(today);
  const [f, setF] = useState({ department: "", office: "", query: "" });
  const [page, setPage] = useState(1);
  const range = view === "week" ? { from: weekStart(anchor), days: 7 } : monthDays(anchor);
  const r = useData(() => rosterFor(userId, { ...range, ...f, page, pageSize: PAGE_SIZE }), [userId, range.from, range.days, f.department, f.office, f.query, page]);
  const shiftIds = useData(() => getShifts({ includeInactive: true }).map((s) => s.id), []);
  const shifts = useData(() => getShifts(), []);
  const step = (k) => { setPage(1); setAnchor(view === "week" ? addDays(range.from, 7 * k) : (() => { const y = Number(range.from.slice(0, 4)), m = Number(range.from.slice(5, 7)) + k; const d = new Date(Date.UTC(y, m - 1, 1)); return d.toISOString().slice(0, 10); })()); };
  const set = (k) => (v) => { setF((s) => ({ ...s, [k]: v })); setPage(1); };
  const last = addDays(range.from, range.days - 1);
  const label = view === "week" ? `${formatDay(range.from)} to ${formatDay(last, true)}` : `${monthName(Number(range.from.slice(5, 7)))} ${range.from.slice(0, 4)}`;
  const compact = view === "month";
  if (!r.ok) return <EmptyState title="The roster couldn't be read" text={r.error} />;
  return (
    <>
      <PageHeader title="Roster" subtitle={r.all ? "Who works which shift, for everyone" : "Who works which shift: you and your team"} />
      <section className="rs-panel" aria-labelledby="rs-range" data-dom="attendance">
        <div className="rs-bar">
          <Segmented label="Show" value={view} onChange={(v) => { setView(v); setPage(1); }} options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
          <div className="rs-nav">
            <button type="button" className="ds-btn ds-btn--sm ds-btn--ghost rs-step" aria-label={view === "week" ? "Previous week" : "Previous month"} id="rs-prev" onClick={() => step(-1)}><svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></button>
            <h2 className="rs-range" id="rs-range" aria-live="polite">{label}</h2>
            <button type="button" className="ds-btn ds-btn--sm ds-btn--ghost rs-step" aria-label={view === "week" ? "Next week" : "Next month"} id="rs-next" onClick={() => step(1)}><svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg></button>
            <button type="button" className="ds-btn ds-btn--sm" id="rs-today" onClick={() => { setAnchor(today); setPage(1); }}>Today</button>
          </div>
          {r.all && (
            <div className="rs-filters">
              <FilterSelect label="Department" value={f.department} onChange={set("department")} options={getAllDepartments().map((x) => ({ value: x.code, label: x.name }))} />
              <FilterSelect label="Office" value={f.office} onChange={set("office")} options={getOffices().map((o) => ({ value: o.id, label: o.name }))} />
              <FilterSearch label="Name" value={f.query} onChange={set("query")} placeholder="Find a person" />
            </div>
          )}
        </div>
        {r.rows.length === 0 ? <EmptyState title="Nobody to show" text="No one matches these filters." /> : (
          <div className="rs-wrap" role="region" aria-label={`Roster, ${label}`} tabIndex={0}>
            <table className={`rs-grid${compact ? " rs-grid--month" : ""}`} id="rs-grid" data-export-exempt="the roster grid (people by days), a planning view with its own filters" data-filter-exempt="the roster grid (people by days), a planning view with its own filters">
              <thead>
                <tr>
                  <th scope="col" className="rs-head rs-head--person">Person</th>
                  {r.days.map((d) => (
                    <th scope="col" key={d.date} className={`rs-head${d.date === today ? " is-today" : ""}${d.holiday ? " is-holiday" : ""}`} aria-label={`${d.weekday} ${formatDay(d.date, true)}${d.holiday ? `, ${d.holiday}` : ""}`}>
                      <span className="rs-head__wd" aria-hidden="true">{compact ? d.weekday.slice(0, 1) : d.weekday}</span><span className="rs-head__day" aria-hidden="true">{d.day}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {r.rows.map((p) => (
                  <tr key={p.id} className={p.id === userId ? "is-me" : undefined} data-person={p.id}>
                    <th scope="row" className="rs-person"><span className="rs-avatar" aria-hidden="true">{initials(p.name)}</span><span className="rs-person__name">{p.name}{p.id === userId ? <span className="rs-you"> (you)</span> : null}</span></th>
                    {p.cells.map((c) => <Cell key={c.date} c={c} hue={hueOf(shiftIds, c.shiftId)} compact={compact} />)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {r.pages > 1 && <Pagination totalItems={r.total} pageSize={r.pageSize} currentPage={r.page} onPageChange={setPage} />}
        <ul className="rs-legend" aria-label="Key">
          {shifts.map((s) => <li key={s.id}><span className="rs-chip rs-chip--key" data-dom={hueOf(shiftIds, s.id)} aria-hidden="true">{compact ? s.name.slice(0, 1) : s.start}</span>{`${s.name}, ${clockWords(s.start)} to ${clockWords(s.end)}`}</li>)}
          {[["off", "neutral", "Weekly off"], ["holiday", "alert", "Holiday"], ["leave", "leave", "Approved leave"], ["visit", "it", "Client or official visit"]].map(([k, dom, w]) => (
            <li key={k}><span className={`rs-chip rs-chip--key rs-chip--${k}`} data-dom={dom} aria-hidden="true">{compact ? SHORT[k] : KIND_WORD[k]}</span>{w}</li>
          ))}
        </ul>
      </section>
    </>
  );
}

export default function Roster() {
  return <OwnPage page={ROSTER} title="Roster" allowed={mayOpenAttPage(ROSTER)}><Content /></OwnPage>;
}