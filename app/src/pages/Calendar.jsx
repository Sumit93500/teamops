// Calendar (CD1): the app's own page at /pages/calendar/calendar.html, in the sidebar's Time & Attendance group, for everyone signed in.
// Month and Week. Layers as colour-coded chips: Leave, Holidays, Birthdays and anniversaries (only while HR's company switch is on), Trips, Client
// visits, Week off. Who sees what is data/calendar.js's one rule (a teammate's leave is only "Away", never a type or a reason; a pending or rejected
// request only for its owner and approvers); this page draws what it returns and never filters it. A team filter (My team, My department, Everyone
// where allowed). A day opens a small panel of its items. Keyboard: arrows move the day (left and right a day, up and down a week), Enter or Space
// opens it, Escape closes the panel. At 412 the grid is a list by day. Motion respects reduced motion (design/cd1.css).
import { useEffect, useRef, useState } from "react";
import { calendarItems, calendarScopes, calendarSettings, setShowBirthdays, mayChangeCalendar, LAYERS, LAYER_WORDS } from "../../../assets/js/data/calendar.js";
import { dayNumber, isoFromDayNumber } from "../../../assets/js/data/holidays.js";
import { weekdayOf } from "../../../assets/js/data/shift-engine.js";
import { formatDay, todayIso, monthName } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import "../design/en1.css";   // EN1: a cancelled event is struck through
import { PageHeader } from "../components/Layout.jsx";
import { Segmented, SelectField } from "../components/Controls.jsx";
import { Switch } from "../components/Form.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { useToast } from "../ui/Toast.jsx";
import { usePhone } from "../ui/phone.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { CALENDAR } from "../routes.js";
import { isRecruiter } from "../../../assets/js/data/rec-store.js";   // RC1
import { myInterviews } from "../../../assets/js/data/rec-interviews.js";
import { candidateUrl } from "../ui/rec-parts.jsx";
import { Link } from "react-router-dom";
import "../design/cd1.css";

const DOM = { leave: "leave", holiday: "alert", birthday: "approvals", trip: "it", visit: "tasks", weekoff: "neutral", events: "money", interview: "approvals" };   // RC1: interview
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const LONG_DAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MAX_CHIPS = 3;
const addDays = (iso, n) => isoFromDayNumber(dayNumber(iso) + n);
const mondayOf = (iso) => addDays(iso, -((weekdayOf(iso) + 6) % 7));
const monthOf = (iso, n) => { const d = new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + n, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`; };
const dayWords = (iso) => `${LONG_DAY[weekdayOf(iso)]}, ${formatDay(iso, true)}`;

// the chip's words: "Aarav: Away" (the person first name), "You: Casual leave", or just the title for a holiday
const chipText = (it, selfId) => (it.who ? `${it.userId === selfId ? "You" : it.who.split(" ")[0]}: ${it.title}` : it.title);
const statusWord = (it) => (it.status === "pending" ? "Pending" : it.status === "rejected" ? "Denied" : it.status === "cancelled" ? "Withdrawn" : "");   // RT2
const itemWords = (it, selfId) => `${LAYER_WORDS[it.layer]}: ${chipText(it, selfId)}${it.detail ? `, ${it.detail}` : ""}${statusWord(it) ? `, ${statusWord(it).toLowerCase()}` : ""}`;

function Chip({ it, selfId }) {
  return (
    <span className={`cd-chip${it.status !== "approved" ? ` is-${it.status}` : ""}`} data-dom={DOM[it.layer]} data-layer={it.layer} data-status={it.status} title={itemWords(it, selfId)}>
      <span className="cd-chip__text">{chipText(it, selfId)}</span>
      {statusWord(it) && <span className="cd-chip__flag">{statusWord(it)}</span>}
    </span>
  );
}

function DayPanel({ date, items, selfId, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, [date]);
  return (
    <section className="cd-day" id="cal-day" aria-label={`Items on ${dayWords(date)}`} tabIndex={-1} ref={ref} onKeyDown={(e) => { if (e.key === "Escape") { e.stopPropagation(); onClose(); } }}>
      <div className="cd-day__head">
        <h2 className="cd-day__title">{dayWords(date)}</h2>
        <button type="button" className="ds-btn" id="cal-day-close" onClick={onClose}>Close</button>
      </div>
      {items.length ? (
        <ul className="cd-day__list">
          {items.map((it) => (
            <li key={it.key + it.status} className="cd-day__item" data-dom={DOM[it.layer]}>
              <span className="cd-day__dot" aria-hidden="true" />
              <div><p className="cd-day__what">{chipText(it, selfId)}{statusWord(it) && <span className="cd-chip__flag">{statusWord(it)}</span>}</p>
                <p className="cd-day__sub">{LAYER_WORDS[it.layer]}{it.detail ? `, ${it.detail}` : ""}</p>
                {it.candidateId && <Link className="rc-link" to={candidateUrl(it.candidateId)}>Open the candidate</Link>}</div>
            </li>
          ))}
        </ul>
      ) : <p className="cd-day__none">Nothing on this day.</p>}
    </section>
  );
}

function Grid({ days, month, today, byDate, focus, setFocus, open, setOpen, selfId, view }) {
  const refs = useRef({});
  const moved = useRef(false);
  // a key moved the day: the DOM focus follows it, also when the arrow carried the page to the next month or week
  useEffect(() => { if (moved.current && refs.current[focus]) { refs.current[focus].focus(); moved.current = false; } }, [focus, days[0]]);
  const onKey = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (step !== undefined) { e.preventDefault(); moved.current = true; setFocus(addDays(focus, step)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOpen(focus); }
    else if (e.key === "Home") { e.preventDefault(); moved.current = true; setFocus(mondayOf(focus)); }
    else if (e.key === "End") { e.preventDefault(); moved.current = true; setFocus(addDays(mondayOf(focus), 6)); }
  };
  return (
    <div className={`cd-grid cd-grid--${view}`} role="grid" aria-label="Calendar" onKeyDown={onKey}>
      <div className="cd-grid__head" role="row">{DAY_NAMES.map((n) => <span key={n} role="columnheader" className="cd-grid__dow">{n}</span>)}</div>
      <div className="cd-grid__body">
        {days.map((d) => {
          const items = byDate.get(d) ?? [];
          const shown = view === "week" ? items : items.slice(0, MAX_CHIPS);
          return (
            <div key={d} role="gridcell" className="cd-cell" data-date={d} data-out={view === "month" && d.slice(0, 7) !== month.slice(0, 7) ? "1" : undefined} data-today={d === today ? "1" : undefined} data-open={d === open ? "1" : undefined}>
              <button type="button" ref={(el) => { refs.current[d] = el; }} className="cd-cell__btn" tabIndex={d === focus ? 0 : -1} aria-expanded={String(d === open)} aria-controls="cal-day"
                aria-label={`${dayWords(d)}, ${items.length ? `${items.length} ${items.length === 1 ? "item" : "items"}` : "nothing"}`} onFocus={() => setFocus(d)} onClick={() => setOpen(d === open ? null : d)}>
                <span className="cd-cell__num">{Number(d.slice(8))}</span>
              </button>
              <div className="cd-cell__items" aria-hidden="true">
                {shown.map((it) => <Chip key={it.key + it.status} it={it} selfId={selfId} />)}
                {items.length > shown.length && <span className="cd-more">+{items.length - shown.length} more</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 412: a list by day (only the days that have something)
function DayList({ days, byDate, open, setOpen, selfId, today }) {
  const withItems = days.filter((d) => (byDate.get(d) ?? []).length);
  if (!withItems.length) return <EmptyState title="Nothing on the calendar" text="No items in this period for the layers and people you chose." />;
  return (
    <ol className="cd-list" id="cal-list" aria-label="Calendar by day">
      {withItems.map((d) => (
        <li key={d} className="cd-list__day" data-date={d} data-today={d === today ? "1" : undefined}>
          <button type="button" className="cd-list__date" aria-expanded={String(d === open)} aria-controls="cal-day" onClick={() => setOpen(d === open ? null : d)}>{dayWords(d)}</button>
          <div className="cd-list__items">{byDate.get(d).map((it) => <Chip key={it.key + it.status} it={it} selfId={selfId} />)}</div>
        </li>
      ))}
    </ol>
  );
}

export default function Calendar() {
  const { userId } = useSession();
  const toast = useToast();
  const phone = usePhone();
  const today = todayIso();
  const [view, setView] = useState("month");
  const [anchor, setAnchor] = useState(today);
  const [scope, setScope] = useState("team");
  const [layers, setLayers] = useState(LAYERS);
  const [focus, setFocus] = useState(today);
  const [open, setOpen] = useState(null);

  const first = view === "month" ? monthOf(anchor, 0) : mondayOf(anchor);
  const gridStart = mondayOf(first);
  const count = view === "week" ? 7 : Math.ceil((((dayNumber(monthOf(anchor, 1)) - dayNumber(gridStart))) ) / 7) * 7;
  const days = Array.from({ length: count }, (_, i) => addDays(gridStart, i));
  const from = days[0], to = days[days.length - 1];
  const d = useData(() => ({
    interviews: isRecruiter(userId) || myInterviews(userId).length > 0, scopes: calendarScopes(userId), settings: calendarSettings(), may: mayChangeCalendar(userId),
    items: calendarItems(userId, from, to, { layers, scope }) ?? [],
  }), [userId, from, to, layers.join(), scope]);
  const byDate = new Map();
  for (const it of d.items) byDate.set(it.date, [...(byDate.get(it.date) ?? []), it]);
  const shownLayers = LAYERS.filter((l) => (l !== "birthday" || d.settings.showBirthdays) && (l !== "interview" || d.interviews));   // RC1: Interviews only for a panelist or a recruiter
  const title = view === "month" ? `${monthName(Number(anchor.slice(5, 7)))} ${anchor.slice(0, 4)}` : `${formatDay(from)} to ${formatDay(to, true)}`;

  const move = (n) => {
    const next = view === "month" ? monthOf(anchor, n) : addDays(anchor, 7 * n);
    setAnchor(next); setFocus(next); setOpen(null);
  };
  const toToday = () => { setAnchor(today); setFocus(today); setOpen(null); };
  const setFocusDay = (iso) => {   // an arrow past the edge of what is drawn moves the page
    setFocus(iso);
    if (iso < from || iso > to) setAnchor(iso);
  };
  const toggle = (l) => setLayers((cur) => (cur.includes(l) ? cur.filter((x) => x !== l) : [...cur, l]));
  const flip = (on) => { const r = setShowBirthdays(userId, on); if (!r.ok) { toast(r.error, "error"); return; } bump(); toast(on ? "Birthdays and anniversaries are on the calendar." : "Birthdays and anniversaries are off the calendar.", "success"); };

  return (
    <OwnPage page={CALENDAR} title="Calendar">
      <PageHeader title="Calendar" subtitle="Leave, holidays, trips and visits for your team." />
      <div className="cd-panel" id="cal-panel">
        <div className="cd-bar">
          <div className="cd-nav" role="group" aria-label="Move the calendar">
            <button type="button" className="ds-btn" id="cal-prev" aria-label={view === "month" ? "Previous month" : "Previous week"} onClick={() => move(-1)}>‹</button>
            <button type="button" className="ds-btn" id="cal-today" onClick={toToday}>Today</button>
            <button type="button" className="ds-btn" id="cal-next" aria-label={view === "month" ? "Next month" : "Next week"} onClick={() => move(1)}>›</button>
            <h2 className="cd-title" id="cal-title" aria-live="polite">{title}</h2>
          </div>
          <div className="cd-bar__end">
            <Segmented label="View" value={view} onChange={(v) => { setView(v); setOpen(null); }} options={[{ value: "month", label: "Month" }, { value: "week", label: "Week" }]} />
            <SelectField label="Show" value={d.scopes.some((s) => s.id === scope) ? scope : "team"} onChange={setScope} options={d.scopes.map((s) => ({ value: s.id, label: s.label }))} />
          </div>
        </div>
        <div className="cd-layers" role="group" aria-label="Layers">
          {shownLayers.map((l) => (
            <button key={l} type="button" className="cd-layer" data-dom={DOM[l]} data-layer={l} aria-pressed={String(layers.includes(l))} onClick={() => toggle(l)}>
              <span className="cd-layer__dot" aria-hidden="true" />{LAYER_WORDS[l]}
            </button>
          ))}
        </div>
        {d.may && <div className="cd-switch"><Switch id="cal-birthdays" label="Show birthdays and anniversaries" checked={d.settings.showBirthdays} onChange={flip} /></div>}
        <div className={`cd-body${open ? " has-day" : ""}`}>
          <div className="cd-main">
            {phone ? <DayList days={days} byDate={byDate} open={open} setOpen={setOpen} selfId={userId} today={today} />
              : <Grid days={days} month={anchor} today={today} byDate={byDate} focus={focus} setFocus={setFocusDay} open={open} setOpen={setOpen} selfId={userId} view={view} />}
          </div>
          {open && <DayPanel date={open} items={byDate.get(open) ?? []} selfId={userId} onClose={() => setOpen(null)} />}
        </div>
      </div>
    </OwnPage>
  );
}