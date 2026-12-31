// RD1 (STEP 5, F1-F8): the Admin's home, rebuilt per design-ref/admin-desktop-*.html and phone-home-*.html, on REAL data only:
//   the greeting and a one-line summary; Today's rhythm (F1 arrivals, F5 Today / Week and the Office / Department filters, F6 Live, F8
//   the chips' trends); Your day (the existing Check in / Check out panel); Not in yet (F2) with Nudge (F3); Needs you with inline Approve (F4);
//   the month's payroll (F7) and Running low; People, Attendance this week and Off today. Every title and tile links to its page only when
//   the person may open it (components/Kit.jsx: QA-FIX2's tileTarget). The pure rules are data/rhythm.js; the reads data/rhythmData.js.
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { shiftDayFor } from "../../../assets/js/data/shift-days.js";
import { lowStock } from "../../../assets/js/data/stock-ledger.js";
import { sendReminders, mayNudge, nudgeWait } from "../../../assets/js/data/attendance-reminders.js";
import { formatDay, weekdayName, nameOf, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { localDayOf } from "../../../assets/js/data/day-text.js";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { waitingFor } from "../data/waiting.js";
import { itemFlags } from "../data/approvalRoutes.js";
import { rhythmToday, payrollState, peopleNow, offToday } from "../data/rhythmData.js";
import { clockOf, expectedAt } from "../data/rhythm.js";
import { pageUrl, DIRECTORY } from "../routes.js";
import { Card, StatTile, Chip, Avatar, AvatarStack, ProgressBar, Steps, Popover, EmptyState, Select, MaybeLink, Icon, Segmented, useToast, useConfirm } from "../components/Kit.jsx";
import { TileLink, tileTarget } from "../components/TileLink.jsx";
import { openApprovalCard } from "./ApprovalCard.jsx";
import { useDecision, LEAVE_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, ASSET_FLOW, SALARY_FLOW, LOCATION_FLOW, PROFILE_FLOW, OVERTIME_FLOW, VISIT_FLOW } from "../components/Decision.jsx";
import CheckInPanel from "./CheckInPanel.jsx";
import { greetingFor, todayWords, markNeeded } from "./DashFrame.jsx";
import { useFestival } from "./heroBanner.jsx";   // RD2: the festival greeting in the hello

const TEAM = "attendance/team-attendance.html", INBOX = "requests/approvals-inbox.html", PAYROLL = "payroll/payroll-run.html", STOCK = "inventory/stock-movements.html", USERS = "users/users-list.html", MY_ATT = "attendance/my-attendance.html";
const team = (tab) => `${pageUrl(TEAM)}?tab=${tab}`;
const PREF_KEY = (id) => `officeos:rhythm:${id}`;
const KIND_WORDS = { leave: "Leave", corrections: "Regularization", expenses: "Expense claim", assets: "Asset request", salary: "Salary change", locations: "Location change", profile: "Bank and tax change",
  overtime: "Overtime", visits: "Visit", itApprovals: "IT request", unlock: "Locked account", visitLocations: "Visit location", places: "Place", trips: "Trip", advances: "Advance", tickets: "Helpdesk",
  goals: "Goal", reviewReopens: "Self-review", appeals: "Appeal", plans: "Improvement plan", requisitions: "Opening", settlements: "Settlement", payitems: "Pay item", offers: "Offer", exits: "Resignation",
  exitWithdrawals: "Withdrawal", planTasks: "Exit task" };
const firstName = (n) => String(n ?? "").trim().split(/\s+/)[0] ?? "";
const clock12 = (min) => { const h = Math.floor(min / 60) % 24, m = min % 60; return { hm: `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")}`, ap: h < 12 ? "AM" : "PM" }; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const sentOn = (r) => r.appliedOn ?? (r.requestedAt ? localDateOf(r.requestedAt) : r.enteredAt ? localDayOf(r.enteredAt) : r.createdAt ? localDayOf(r.createdAt) : null);
const daysBetween = (a, b) => Math.max(0, Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000));

// F5: the person's view and filters, for this session (sessionStorage; blocked storage keeps them in memory)
function readPrefs(id) { try { const v = JSON.parse(window.sessionStorage.getItem(PREF_KEY(id)) ?? "null"); return v && typeof v === "object" ? v : {}; } catch { return {}; } }
function writePrefs(id, v) { try { window.sessionStorage.setItem(PREF_KEY(id), JSON.stringify(v)); } catch { /* blocked */ } }
// RD2 (addendum 4): on a phone the arrivals chart is behind "Show arrivals chart", closed at first, remembered per person for the session
const CHART_KEY = (id) => `officeos:rhythm-chart:${id}`;
function readChart(id) { try { return window.sessionStorage.getItem(CHART_KEY(id)) === "open"; } catch { return false; } }
function writeChart(id, open) { try { window.sessionStorage.setItem(CHART_KEY(id), open ? "open" : "closed"); } catch { /* blocked */ } }

// F6: recompute every 60 s, on window focus and on another tab's change (the bus already bumps on a storage event); paused while hidden,
// refreshed on return
export function useLiveTick() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let timer = 0;
    const go = () => setTick((t) => t + 1);
    const start = () => { window.clearInterval(timer); timer = window.setInterval(go, 60000); };
    const onVis = () => { if (document.hidden) window.clearInterval(timer); else { go(); start(); } };
    if (!document.hidden) start();
    window.addEventListener("focus", go);
    document.addEventListener("visibilitychange", onVis);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", go); document.removeEventListener("visibilitychange", onVis); };
  }, []);
  return tick;
}

// ---------- F1: the arrivals chart ----------
const W = 1000, H = 150;
// RD2-fix (addendum 5): round y-axis values, 3 or 4 of them from 0 (a step of 1, 2 or 5 times a power of ten)
function niceTicks(max) {
  const steps = [1, 2, 5].flatMap((m) => [1, 10, 100, 1000].map((p) => m * p)).sort((p, q) => p - q);
  const step = steps.find((s) => s >= max / 3) ?? steps.at(-1);
  const end = Math.max(2, Math.ceil(max / step)) * step;
  const out = [];
  for (let n = 0; n <= end; n += step) out.push(n);
  return out;
}
const PLOT_PX = 150, LABEL_PX = 16;   // the plot's height in rd1.css; a label's line
// RD2-fix: "Expected N" on the dashed line and "Actual N" on the solid one at the NOW marker, left of it (right of it when NOW is near the
// chart's left edge), never on each other or on the NOW tag (nudged apart when closer than a label); the "N behind" bracket on the other side.
function EndLabels({ e, n, behind, yE, yA, flip }) {
  const upper = Math.min(yE, yA), lower = Math.max(yE, yA);
  let tUp = Math.max(2, upper - LABEL_PX - 2), tLow = lower + 2;   // the higher line's label sits above it, the lower's below it
  if (tLow - tUp < LABEL_PX) tLow = tUp + LABEL_PX;
  if (tLow + LABEL_PX > PLOT_PX) { tLow = PLOT_PX - LABEL_PX; tUp = Math.max(2, Math.min(tUp, tLow - LABEL_PX)); }
  const expUp = yE <= yA;
  const side = flip ? "is-right" : "is-left";
  return (
    <>
      <span className={`rd-arrivals__label rd-arrivals__label--exp ${side}`} aria-hidden="true" style={{ top: `${expUp ? tUp : tLow}px` }}>Expected {e}</span>
      <span className={`rd-arrivals__label rd-arrivals__label--act ${side}`} aria-hidden="true" style={{ top: `${expUp ? tLow : tUp}px` }}>Actual {n}</span>
      {behind > 0 && (
        <span className={`rd-arrivals__gap ${flip ? "is-left" : "is-right"}`} style={{ top: `${upper}px`, height: `${Math.max(2, lower - upper)}px` }} aria-hidden="true">
          <b>{behind} behind</b>
        </span>
      )}
    </>
  );
}

function ArrivalsChart({ a, now, asTable }) {
  const span = a.axis.to - a.axis.from;
  const x = (t) => ((Math.min(a.axis.to, Math.max(a.axis.from, t)) - a.axis.from) / span) * W;
  // RD2-fix (addendum 5): the y axis, 3 or 4 round values up to the larger of expected and actual (design-ref/admin-desktop-*.png)
  const yTicks = niceTicks(Math.max(1, ...a.expected.map((s) => s.n), ...a.actual.map((s) => s.n)));
  const top = yTicks.at(-1);
  const y = (n) => H - 6 - (n / top) * (H - 18);
  const path = (steps) => steps.map((s, i) => `${i ? `H${x(s.t).toFixed(1)}V${y(s.n).toFixed(1)}` : `M${x(s.t).toFixed(1)},${y(s.n).toFixed(1)}`}`).join("") + `H${x(Math.min(now, a.axis.to)).toFixed(1)}`;
  const pathAll = (steps) => steps.map((s, i) => `${i ? `H${x(s.t).toFixed(1)}V${y(s.n).toFixed(1)}` : `M${x(s.t).toFixed(1)},${y(s.n).toFixed(1)}`}`).join("") + `H${W}`;
  const big = [...a.lanes].sort((p, q) => q.due - p.due)[0];
  const ticks = [];
  for (let t = Math.ceil(a.axis.from / 180) * 180; t <= a.axis.to; t += 180) ticks.push(t);
  const people = a.lanes.flatMap((l) => l.people.filter((p) => p.inAt !== null && p.inAt <= now).map((p) => ({ ...p, shift: l.name })));
  const countAt = (t) => a.actual.filter((s) => s.t <= t).at(-1)?.n ?? 0;
  if (asTable) {
    return (
      <div className="table-wrap rd-table">
        <table className="table table--tight ds-chart__table" id="arrivals-table" data-export-exempt="a dashboard card's own figures" data-filter-exempt="a dashboard card's own figures">
          <caption className="visually-hidden">Arrivals today: who was due when, and who checked in</caption>
          <thead><tr><th>Shift</th><th>Due in by</th><th>Due</th><th>In</th></tr></thead>
          <tbody>{a.lanes.map((l) => <tr key={l.name}><td>{l.name}</td><td>{clockOf(l.start)}{l.continues ? " (continues past midnight)" : ""}</td><td className="table__num">{l.due}</td><td className="table__num">{l.in}</td></tr>)}</tbody>
          <tfoot><tr><td>Now, {clockOf(now)}</td><td /><td className="table__num">Expected {a.expectedNow}</td><td className="table__num">Actual {a.actualNow}</td></tr></tfoot>{/* RD2-fix: the chart's end labels */}
        </table>
      </div>
    );
  }
  return (
    <div className="rd-arrivals" id="arrivals-chart" data-chart-exempt="arrivals curve: named, with its own View as table" /* RD2: ch2's exemption, as the hero plot's */ style={{ "--now": `${(x(now) / W) * 100}%` }}>
      <div className="rd-arrivals__plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={`Arrivals today: ${a.expectedNow} expected by ${clockOf(now)}, ${a.actualNow} in${a.behind ? `, ${a.behind} behind` : ""}. The table view lists them.`}>
          {big && <rect className="rd-arrivals__hours" x={x(big.start)} y="0" width={Math.max(0, x(big.end) - x(big.start))} height={H} />}
          {ticks.map((t) => <line key={t} className="rd-arrivals__grid" x1={x(t)} x2={x(t)} y1="0" y2={H} />)}
          {yTicks.map((n) => <line key={`y${n}`} className="rd-arrivals__grid rd-arrivals__grid--y" x1="0" x2={W} y1={y(n)} y2={y(n)} />)}
          <path className="rd-arrivals__expected" d={pathAll(a.expected)} />
          <path className="rd-arrivals__actual" d={path(a.actual)} />
        </svg>
        {now >= a.axis.from && now <= a.axis.to && <span className="rd-arrivals__now" aria-hidden="true"><b>Now {clockOf(now)}</b></span>}
        {now >= a.axis.from && now <= a.axis.to && <EndLabels e={a.expectedNow} n={a.actualNow} behind={a.behind} yE={(y(a.expectedNow) / H) * PLOT_PX} yA={(y(a.actualNow) / H) * PLOT_PX} flip={x(now) / W < 0.18} />}
        {people.map((p) => (
          <span key={p.userId} className={`rd-arrivals__pt${p.late ? " is-late" : ""}`} style={{ left: `${(x(p.inAt) / W) * 100}%`, top: `${(y(countAt(p.inAt)) / H) * 100}%` }}>
            <Popover label={`${p.name}: ${p.late ? "late" : "on time"}, checked in at ${clockOf(p.inAt)}, ${p.shift}`} trigger={<i aria-hidden="true" />}>
              <strong>{p.name}</strong><span>{p.late ? "Late" : "On time"} · checked in at {clockOf(p.inAt)}</span><span>{p.shift}</span>
            </Popover>
          </span>
        ))}
      </div>
      <div className="rd-arrivals__yaxis" aria-hidden="true">{yTicks.map((n) => <span key={n} style={{ top: `${(y(n) / H) * 100}%` }}>{n}</span>)}</div>
      <div className="rd-arrivals__axis" aria-hidden="true">{ticks.map((t) => <span key={t} style={{ left: `${(x(t) / W) * 100}%` }}>{clockOf(t)}</span>)}</div>
      <div className="rd-lanes" id="arrival-lanes" aria-label="Shifts, who is in">
        <div className="rd-lanes__title">Shifts · who is in</div>
        {a.lanes.map((l) => (
          <div className="rd-lane" key={l.name} data-lane={l.name}>
            <span className="rd-lane__name">{l.name}</span><span className="rd-lane__n">{l.in} of {l.due}</span>
            <span className="rd-lane__track" aria-hidden="true">
              <span className={`rd-lane__bar${l.continues ? " is-continuing" : ""}`} style={{ left: `${(x(l.start) / W) * 100}%`, width: `${((x(l.end) - x(l.start)) / W) * 100}%` }}>
                {l.people.map((p) => <i key={p.userId} className={p.inAt === null || p.inAt > now ? "is-out" : p.late ? "is-late" : "is-in"} />)}
              </span>
            </span>
            {l.continues && <span className="rd-lane__more">continues</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

function WeekChart({ week, id = "week-chart", compact = false }) {
  const max = Math.max(1, ...week.map((d) => d.onTime + d.late + d.leave));
  return (
    <div className={`rd-week${compact ? " rd-week--compact" : ""}`} id={id}>
      <ul className="rd-week__bars" aria-hidden="true">
        {week.map((d) => (
          <li key={d.date} className={d.future ? "is-future" : d.gap ? "is-gap" : ""}>
            <span className="rd-week__stack" style={{ height: `${((d.onTime + d.late + d.leave) / max) * 100}%` }}>
              {!compact && <i className="is-leave" style={{ flex: d.leave }} />}{!compact && <i className="is-late" style={{ flex: d.late }} />}<i className="is-on" style={{ flex: compact ? d.onTime + d.late : d.onTime }} />
            </span>
            <small>{d.label}</small>
          </li>
        ))}
      </ul>
      <table className="visually-hidden ds-chart__table" data-export-exempt="a dashboard card's own figures" data-filter-exempt="a dashboard card's own figures"><caption>This week, Monday to Sunday</caption><thead><tr><th>Day</th><th>On time</th><th>Late</th><th>On leave</th></tr></thead>
        <tbody>{week.map((d) => <tr key={d.date}><td>{d.label}</td><td>{d.future ? "to come" : d.onTime}</td><td>{d.future ? "" : d.late}</td><td>{d.future ? "" : d.leave}</td></tr>)}</tbody></table>
    </div>
  );
}

// ---------- the rhythm card (F1, F5, F6, F8) ----------
export function Rhythm({ userId, tick }) {
  const [prefs, setPrefs] = useState(() => ({ view: "today", office: "", dept: "", ...readPrefs(userId) }));
  const [asTable, setAsTable] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);   // RD2 (addendum 4): a phone folds Today / Week and the filters into one Filters button
  const [chartOpen, setChartOpen] = useState(() => readChart(userId));
  const flipChart = () => setChartOpen((v) => { writeChart(userId, !v); return !v; });
  const set = (k, v) => setPrefs((p) => { const n = { ...p, [k]: v }; writePrefs(userId, n); return n; });
  const r = useData(() => ({ ...rhythmToday(userId, { office: prefs.office, dept: prefs.dept }), at: officeNow().minutes }), [userId, prefs.office, prefs.dept, tick]);
  const c = r.chips, t = r.trends;
  const where = [r.offices.find((o) => o.value === prefs.office)?.label, r.departments.find((d) => d.value === prefs.dept)?.label].filter(Boolean).join(", ");
  const overdueLanes = r.arrivals.lanes.filter((l) => l.in === 0 && l.due > 0 && l.people.every((p) => r.now > l.start));
  return (
    <Card id="rhythm" className="rd-rhythm" title="Today's rhythm" link={team("all")}
      extra={(
        <div className="rd-rhythm__tools" id="rhythm-tools" data-open={toolsOpen ? "" : undefined}>
          <button type="button" className="rd-linkbtn rd-rhythm__filters" id="rhythm-filters" aria-expanded={String(toolsOpen)} aria-controls="rhythm-tools" onClick={() => setToolsOpen((v) => !v)}>Filters</button>
          <span className="rd-live" id="rhythm-live" role="status"><i aria-hidden="true" />Live · updated {clockOf(r.at)}</span>
          <Segmented label="Show" value={prefs.view} onChange={(v) => set("view", v)} options={[{ value: "today", label: "Today" }, { value: "week", label: "Week" }]} />
          {r.offices.length > 1 && <Select id="rhythm-office" label="Office" value={prefs.office} onChange={(e) => set("office", e.target.value)} options={r.offices} allLabel="All offices" />}
          {r.departments.length > 1 && <Select id="rhythm-dept" label="Department" value={prefs.dept} onChange={(e) => set("dept", e.target.value)} options={r.departments} allLabel="All departments" />}
        </div>
      )}>
      <p className="rd-rhythm__scope" id="rhythm-scope">{prefs.view === "week" ? "This week" : "Today"}{where ? ` · ${where}` : r.scopeAll ? " · everyone" : " · your team"}</p>
      <div className="rd-chips" role="list">
        <div role="listitem"><StatTile id="chip-present" label="Present" tone="ok" value={c.present} to={team("present")} spark={t.present.series} sub={{ text: t.present.words, good: t.present.good }} /></div>
        <div role="listitem"><StatTile id="chip-late" label="Late" tone="wa" value={c.late} to={team("late")} spark={t.late.series} sub={{ text: t.late.words, good: t.late.good }} /></div>
        <div role="listitem"><StatTile id="chip-leave" label="On leave" tone="lv" value={c.onLeave} to={team("on-leave")} spark={t.onLeave.series} sub={{ text: t.onLeave.words, good: null }} /></div>
        <div role="listitem"><StatTile id="chip-notin" label="Not in yet" tone="mut" value={c.notInYet} to={team("not-in")} spark={t.notInYet.series} sub={c.overdue ? { text: `${c.overdue} overdue`, good: false } : { text: t.notInYet.words, good: t.notInYet.good }} /></div>
      </div>
      <button type="button" className="rd-linkbtn rd-rhythm__chart-btn" id="rhythm-chart-toggle" aria-expanded={String(chartOpen)} aria-controls="rhythm-chart" onClick={flipChart}>{chartOpen ? "Hide arrivals chart" : "Show arrivals chart"}</button>
      <div className="rd-rhythm__chart" id="rhythm-chart" data-open={chartOpen ? "" : undefined}>
      {prefs.view === "week" ? <WeekChart week={r.week} /> : r.arrivals.empty ? <EmptyState id="arrivals-empty" title="No shifts today" text="Nobody is scheduled to work today (a holiday, a weekly off or everyone on leave)." /> : (
        <>
          <div className="rd-rhythm__sub"><span className="rd-eyebrow">Arrivals · people in</span>
            <button type="button" className="rd-linkbtn" id="arrivals-as-table" aria-pressed={String(asTable)} onClick={() => setAsTable((v) => !v)}>{asTable ? "View as chart" : "View as table"}</button></div>
          <ArrivalsChart a={r.arrivals} now={r.now} asTable={asTable} />
          <ul className="rd-legend" aria-label="Key">
            <li><i className="k-on" aria-hidden="true" />On time</li><li><i className="k-late" aria-hidden="true" />Late</li><li><i className="k-leave" aria-hidden="true" />On leave</li>
            <li><i className="k-out" aria-hidden="true" />Not in yet</li><li><i className="k-exp" aria-hidden="true" />Expected</li><li><i className="k-act" aria-hidden="true" />Actual</li>
          </ul>
          {/* POLISH-1 (D14): no "Arrivals are N behind expected" banner: the chart's own "N behind" bracket, the Not in yet chip ("N overdue")
              and the Not in yet card (who) say it once each */}
        </>
      )}
      </div>
    </Card>
  );
}

// ---------- Your day ----------
export function YourDay({ userId, tick, strip = false }) {   // POLISH-1 (D14): strip, the Admin home's compact row at the top
  const canMark = useCan("attendance:mark");
  const d = useData(() => { const now = officeNow(); const day = shiftDayFor(userId, now.date); return { now, day, words: todayWords(day), needed: markNeeded(day) || Boolean(day?.checkIn && day?.checkOut) }; }, [userId, tick]);
  const day = d.day;
  if (!day || !canMark) return null;
  const c = clock12(d.now.minutes);
  const start = day.shiftStart, end = day.shiftEnd;
  const [sh, sm] = String(start ?? "0:0").split(":").map(Number), [eh, em] = String(end ?? "0:0").split(":").map(Number);
  const s = sh * 60 + sm, e = (eh * 60 + em) + (eh * 60 + em < s ? 1440 : 0);
  const pct = e > s ? Math.max(0, Math.min(100, Math.round(((d.now.minutes - s) / (e - s)) * 100))) : 0;
  if (strip) {
    return (
      <Card id="your-day" className="rd-day rd-day--strip" title="Your day" link={pageUrl(MY_ATT)} linkText="Timesheet">
        <div className="rd-day__row">
          <div className="rd-day__clock" aria-label={`Office time ${c.hm} ${c.ap}`}>{c.hm}<small>{c.ap}</small></div>
          <div className="rd-day__mid">
            <p className="rd-day__shift" id="your-day-shift">{day.shiftName} shift · {start} – {end}</p>
            <ProgressBar value={pct} label={`${pct}% of the shift`} id="your-day-progress" />
            {d.words && <p className="rd-day__today" id="dash-today" role="status" data-tone={d.words.tone}>{d.words.text}</p>}
          </div>
          {d.needed && <div className="rd-day__panel"><CheckInPanel userId={userId} /></div>}
        </div>
      </Card>
    );
  }
  return (
    <Card id="your-day" className="rd-day" title="Your day" link={pageUrl(MY_ATT)} linkText="Timesheet">
      <div className="rd-day__clock" aria-label={`Office time ${c.hm} ${c.ap}`}>{c.hm}<small>{c.ap}</small></div>
      <p className="rd-day__shift" id="your-day-shift">{day.shiftName} shift · {start} – {end}</p>
      <ProgressBar value={pct} label={`${pct}% of the shift`} id="your-day-progress" />
      <div className="rd-day__scale" aria-hidden="true"><span>{start}</span><span>{pct}% of shift</span><span>{end}</span></div>
      {d.words && <p className="rd-day__today" id="dash-today" role="status" data-tone={d.words.tone}>{d.words.text}</p>}
      {d.needed && <div className="rd-day__panel"><CheckInPanel userId={userId} /></div>}{/* RD2: the old hero's rule (AT1): no button on a day off, leave or a holiday */}
    </Card>
  );
}

// ---------- F2 + F3: Not in yet, Nudge ----------
export function NotInYet({ userId, tick }) {
  const showToast = useToast(), confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const r = useData(() => {
    const t = rhythmToday(userId);
    const ms = Date.now();
    return { list: t.notIn.map((p) => ({ ...p, may: mayNudge(userId, p.userId), wait: nudgeWait(p.userId, ms), open: t.now < p.end })), now: t.now };
  }, [userId, tick]);
  const can = (p) => p.overdue && p.open && p.may && p.wait === 0;
  const ready = r.list.filter(can);
  const anyMay = r.list.some((p) => p.may);
  const send = async (people) => {
    if (!people.length || busy) return;
    const names = people.map((p) => p.name);
    const ok = await confirm({ message: `Send a reminder to ${plural(people.length, "person", "people")}?\n${names.join(", ")}. They see it in the bell; nothing is emailed.`, confirmLabel: "Send reminder" });
    if (!ok) return;
    setBusy(true);
    const res = sendReminders(userId, people.map((p) => p.userId));
    setBusy(false);
    bump();
    if (!res.ok) showToast(res.error, "danger");
    else showToast(res.sent.length ? `Reminder sent to ${plural(res.sent.length, "person", "people")}` : "Nobody needed a reminder just now", res.sent.length ? "success" : "info");
  };
  const top = r.list.slice(0, 5);
  return (
    <Card id="not-in-yet" className="rd-notin" title="Not in yet" count={r.list.length || null} link={team("not-in")}
      extra={anyMay ? <button type="button" className="rd-linkbtn" id="nudge-all" disabled={!ready.length || busy} onClick={() => send(ready)}
        title={ready.length ? `Remind the ${plural(ready.length, "person", "people")} who are overdue` : "Nobody overdue to remind (once every 30 minutes each)"}>Nudge all</button> : null}>
      {top.length === 0 ? <EmptyState id="not-in-none" title="Everyone due is in" text="Nobody expected today is missing." /> : (
        <ul className="rd-rows">
          {top.map((p) => (
            <li key={p.userId} className="rd-row" data-person={p.userId}>
              <Avatar id={p.userId} name={p.name} />
              <span className="rd-row__text"><strong>{p.name}</strong><small title={`${p.shiftName} shift`}>{p.overdue ? `Expected ${clockOf(expectedAt(p) - p.grace)}` : `Starts ${clockOf(p.start)}`}</small></span>
              <span className={`rd-row__when${p.overdue ? " is-bad" : ""}`}>{p.overdue ? <><span className="visually-hidden">Overdue: </span>{p.words}</> : p.words}</span>
              {p.may && p.overdue && p.open && <button type="button" className="ds-btn ds-btn--sm rd-btn rd-btn--sm" data-nudge={p.userId} disabled={p.wait > 0 || busy} onClick={() => send([p])}
                title={p.wait > 0 ? `Reminded recently: again in ${p.wait} min` : `Remind ${p.name}`} aria-label={p.wait > 0 ? `${p.name} was reminded recently` : `Nudge ${p.name}`}>{p.wait > 0 ? "Sent" : "Nudge"}</button>}
            </li>
          ))}
        </ul>
      )}
      {r.list.length > 5 && <MaybeLink to={team("not-in")} className="rd-card__more">View all {r.list.length}</MaybeLink>}
    </Card>
  );
}

// ---------- F4: Needs you ----------
const INLINE = new Set(["leave", "corrections", "expenses", "assets", "salary", "locations", "profile", "overtime", "visits"]);
// the plan's other Needs you rows (dashConfig attentionItems: an overdue or due-today task, ...), as the old home listed them; approvals are the rows above
const ALSO_TONE = { danger: "bad", warning: "wa", info: "info", success: "ok" };
export function NeedsYou({ userId, role, attention = [] }) {
  const also = attention.filter((a) => a.href.split("?")[0] !== INBOX);
  // the Approvals page's own decision flows (components/Decision.jsx useDecision): the same store write, permission check, audit and toast
  const flows = { leave: useDecision(LEAVE_FLOW), corrections: useDecision(CORRECTION_FLOW), expenses: useDecision(EXPENSE_FLOW), assets: useDecision(ASSET_FLOW), salary: useDecision(SALARY_FLOW),
    locations: useDecision(LOCATION_FLOW), profile: useDecision(PROFILE_FLOW), overtime: useDecision(OVERTIME_FLOW), visits: useDecision(VISIT_FLOW) };
  const [pending, setPending] = useState(null);
  const [leaving, setLeaving] = useState([]);
  const today = officeNow().date;
  const list = useData(() => Object.entries(waitingFor(userId, role?.key)).flatMap(([kind, reqs]) => reqs.map((request) => ({ kind, request })))
    .map((w) => { const sent = sentOn(w.request); const flags = itemFlags(w.kind, w.request, userId); return { ...w, key: `${w.kind}-${w.request.id}`, sent, days: sent ? daysBetween(sent, today) : null, escalated: Boolean(flags?.escalated) }; })
    .sort((a, b) => (b.days ?? 0) - (a.days ?? 0)), [userId, role?.key, today]);
  const rows = [...list, ...leaving.filter((g) => !list.some((w) => w.key === g.key))].sort((a, b) => (b.days ?? 0) - (a.days ?? 0)).slice(0, 4);
  const approve = (w) => {
    if (pending) return;
    setPending(w.key);
    // the row is disabled until the decision is done or the confirm is cancelled (approve() resolves either way)
    Promise.resolve(flows[w.kind].approve(w.request, (result) => {
      if (result?.ok) { setLeaving((l) => [...l, { ...w, gone: true }]); window.setTimeout(() => setLeaving((l) => l.filter((x) => x.key !== w.key)), 260); }
    })).finally(() => setPending(null));
  };
  const tone = (w) => (w.escalated ? "bad" : (w.days ?? 0) >= 5 ? "wa" : "ok");
  // RD2: the approvals link only for someone who decides (anything waiting for them, or an approver role); an employee's own "requests wait" line has none
  const toInbox = list.length > 0 || !["emp", "it"].includes(role?.key);
  return (
    <Card id="needs-you" className="rd-needs" title="Needs you" count={list.length || null} link={toInbox ? pageUrl(INBOX) : null} linkText="All approvals →">
      {rows.length === 0 && also.length === 0 ? <EmptyState id="needs-none" title="Nothing needs you right now" /> : rows.length === 0 ? null : (
        <ul className="rd-rows rd-rows--needs">
          {rows.map((w) => {
            const who = nameOf(w.request.userId ?? w.request.requesterId ?? w.request.hiringManagerId ?? w.request.ownerId);
            return (
              <li key={w.key} className={`rd-row rd-need${w.gone ? " is-leaving" : ""}`} data-need={w.key} style={{ "--c": `var(--${tone(w)})` }}>
                <span className="rd-need__edge" aria-hidden="true" />
                <Avatar id={w.request.userId} name={who} />
                <span className="rd-row__text"><strong>{who}</strong><Chip tone="info">{KIND_WORDS[w.kind] ?? w.kind}</Chip></span>
                {/* POLISH-1 (D15): an old or escalated request shows the day it was sent and an Overdue chip, not "104 days · overdue" */}
                <span className={`rd-row__when rd-row__when--${tone(w)}`}>{w.days === null ? "" : w.escalated || w.days > 14 ? <>{`Sent ${formatDay(w.sent)}`}{w.escalated ? <Chip tone="bad" data-overdue="">Overdue</Chip> : null}</> : `${plural(w.days, "day", "days")}`}</span>
                <span className="rd-row__acts">
                  {INLINE.has(w.kind) && !w.gone && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm rd-btn rd-btn--primary rd-btn--sm" data-approve={w.key} disabled={pending === w.key || Boolean(pending)} aria-busy={pending === w.key ? "true" : undefined} onClick={() => approve(w)} aria-label={`Approve: ${who}, ${KIND_WORDS[w.kind] ?? w.kind}`}>Approve</button>}
                  {!w.gone && <button type="button" className="ds-btn ds-btn--sm rd-btn rd-btn--sm" data-review={w.key} aria-haspopup="dialog" onClick={(e) => openApprovalCard(w.kind, w.request.id, { opener: e.currentTarget, refresh: bump })} aria-label={`Review: ${who}, ${KIND_WORDS[w.kind] ?? w.kind}`}>Review</button>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      {also.length > 0 && (
        <ul className="rd-rows rd-rows--also" id="dash-attention" aria-label="Also needs you">
          {also.map((a) => (
            <li key={a.id} className="rd-row rd-also" data-attention={a.id} style={{ "--c": `var(--${ALSO_TONE[a.tone] ?? "mut"})` }}>
              <MaybeLink to={pageUrl(a.href)} className="rd-also__link">{a.text}</MaybeLink>
            </li>
          ))}
        </ul>
      )}
      {Object.values(flows).map((f, i) => <span key={i}>{f.modal}</span>)}
    </Card>
  );
}

// ---------- F7 payroll + Running low ----------
// RD2-A: show picks the parts (the Finance home draws the payroll steps only, the IT home Running low only)
export function PayrollAndStock({ userId, today, show = { pay: true, low: true } }) {
  const canPay = useCan("payroll:view");
  const p = useData(() => (canPay && show.pay ? payrollState(today) : null), [today, canPay, show.pay]);
  const low = useData(() => (show.low && tileTarget(pageUrl(STOCK)) ? (lowStock(userId) ?? []).slice(0, 3) : null), [userId, show.low]);
  if (!p && !low) return null;
  return (
    <section className="rd-card rd-paystock" aria-label="Payroll and stock">
      {p && (
        <div className="rd-pay" id="payroll-steps-card">
          <header className="rd-card__head"><h2 className="rd-card__title"><MaybeLink to={pageUrl(PAYROLL)} className="rd-card__title-link">{p.label} payroll</MaybeLink></h2>
            <span className="rd-card__meta" id="payroll-when">{p.steps.started ? p.steps.status : `Not started · opens ${formatDay(p.opensOn)}`}</span></header>
          <Steps steps={p.steps.steps} id="payroll-steps" label={`${p.label} payroll: ${p.steps.status}`} />
        </div>
      )}
      {low && (
        <div className="rd-low" id="running-low">
          <header className="rd-card__head"><h2 className="rd-card__title">Running low</h2><MaybeLink to={`${pageUrl(STOCK)}?stock=low`} className="rd-card__link">Inventory →</MaybeLink></header>
          {low.length === 0 ? <EmptyState title="Nothing below its reorder level" /> : (
            <ul className="rd-rows">
              {low.map((i) => {
                const out = i.onHand <= 0;
                return (
                  <li key={i.id} className="rd-row rd-low__row">
                    <span className="rd-row__text"><strong>{i.name}</strong></span>
                    <ProgressBar value={Math.max(0, i.onHand)} max={i.reorderLevel} tone={out ? "bad" : "wa"} label={`${i.name}: ${i.onHand} of the reorder level ${i.reorderLevel}`} />
                    <span className={`rd-row__when ${out ? "is-bad" : "is-warn"}`}>{out ? "Out of stock" : `${i.onHand} left`}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

// ---------- People, this week, off today ----------
function SmallTiles({ userId, today, tick }) {
  const people = useData(() => peopleNow(today), [today]);
  const week = useData(() => rhythmToday(userId).week, [userId, tick]);
  const off = useData(() => offToday(userId, today), [userId, today]);
  const usersTo = tileTarget(`${pageUrl(USERS)}?status=current`) ?? pageUrl(DIRECTORY);
  return (
    <div className="rd-small">
      <StatTile id="tile-people" className="rd-mini" label="People" value={people.active} to={usersTo} tone="mut"
        sub={people.joinedThisMonth ? { text: `+${people.joinedThisMonth} joined this month`, good: true } : { text: "Nobody new this month", good: null }}
        note={<AvatarStack people={people.faces} more={people.more} label={`${people.active} people`} />} />
      <div className={`rd-stat rd-mini${tileTarget(team("all")) ? " is-link" : ""}`} id="tile-week" data-stat="week">
        <small className="rd-stat__label">Attendance this week</small>
        <WeekChart week={week} id="tile-week-chart" compact />
        {tileTarget(team("all")) && <TileLink to={team("all")} label="Attendance this week" />}{/* QA-FIX2's tile link: the arrow, the ring, Enter and Space */}
      </div>
      <StatTile id="tile-off" className="rd-mini" label="Off today" value={off.off.length} to={team("on-leave")} tone="lv"
        sub={{ text: off.off.length ? `${off.off.slice(0, 2).map((p) => p.name).join(", ")}${off.off.length > 2 ? ` and ${off.off.length - 2} more` : ""} · on leave` : "Nobody on leave", good: null }}
        note={off.next ? `Next: ${off.next.name} · ${formatDay(off.next.from)}` : null} />
    </div>
  );
}

export default function AdminHome({ actions, attention = [] }) {
  const { user, role, userId } = useSession();
  const tick = useLiveTick();
  const now = useMemo(() => officeNow(), [tick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const today = now.date;
  const fest = useFestival(now.minutes);   // RD2: Round C's festival greeting and chip, words only
  const sum = useData(() => {
    const waiting = Object.values(waitingFor(userId, role?.key)).reduce((n, l) => n + l.length, 0);
    const t = rhythmToday(userId);
    const p = payrollState(today);
    const days = daysBetween(today, p.opensOn);
    return { waiting, inNow: t.chips.present + t.chips.late, due: t.chips.due, pay: p.steps.started ? `payroll ${p.steps.status.toLowerCase()}` : days > 0 ? `payroll opens in ${plural(days, "day", "days")}` : "payroll can be prepared" };
  }, [userId, role?.key, today, tick]);
  return (
    <div className="rd-home" id="rd-home" data-home="">
      <header className="rd-hello m-stagger" id="dash-hello" data-festival={fest?.id} data-festival-kind={fest?.kind} data-festival-phase={fest?.phase}>
        <div>
          <p className="rd-eyebrow"><span id="dash-date">{weekdayName(today)}, {formatDay(today, true)}</span> · <span id="dash-role">{role?.label ?? ""}</span></p>
          <h1 id="dash-greeting">{fest?.greeting ?? greetingFor(now.minutes)}, <span className="rd-hello__name">{firstName(user?.name)}</span></h1>{/* RD2: Round C's festival greeting; the name in the accent (light) */}
          {fest ? <p className="rd-hello__fest"><Chip id="dash-festival" data-phase={fest.phase}>{fest.chip}</Chip></p> : null}
          <p className="rd-hello__sum" id="dash-summary">
            <MaybeLink to={pageUrl(INBOX)}><b>{plural(sum.waiting, "decision", "decisions")}</b></MaybeLink> {sum.waiting === 1 ? "is" : "are"} waiting · <b>{sum.inNow} of {sum.due}</b> are in · {sum.pay}
          </p>
        </div>
        <div className="rd-hello__actions">{actions}</div>
      </header>
      <YourDay userId={userId} tick={tick} strip />{/* POLISH-1 (D14): Your day, a compact strip under the greeting */}
      <div className="rd-grid rd-grid--top m-stagger">{/* RD2 (addendum 4): the day's column first, so a phone shows it right under the greeting; rd2.css keeps the desktop's places */}
        <div className="rd-col rd-col--day">
          <NotInYet userId={userId} tick={tick} />
        </div>
        <Rhythm userId={userId} tick={tick} />
      </div>
      <div className="rd-grid rd-grid--mid m-stagger">
        <NeedsYou userId={userId} role={role} attention={attention} />
        <PayrollAndStock userId={userId} today={today} />
      </div>
      <div className="m-stagger"><SmallTiles userId={userId} today={today} tick={tick} /></div>
    </div>
  );
}