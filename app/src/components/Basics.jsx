// The small components, each in the old pages' own markup so the existing css draws them:
//   StatStrip / StatCard  .stat-strip > .stat (icon, label, value, delta with its tone)      (pages' stats, ui/stats.js)
//   EmptyState            .empty (icon?, title, text, a way on); "No data in this range." for a chart or table
//                         with nothing in the chosen period (the Empty ranges ruling)            (leave-view emptyState)
//   Badge                 .badge (tone, dot, square)
//   PersonCell            .table__user (avatar, name, sub-line)                                  (leave-view personCell)
//   Stepper               .stepper (done, current, not reached)                                  (leave-view step)
//   NotBuilt              a control with nothing behind it: not drawn (F2)
//   Tabs                  .tabs (role tablist) > .tabs__tab, and the panel shown                 (ui/tabs.js)
import { NumberOpen } from "./RowsSheet.jsx";   // FIN F26
import { useState } from "react";
import { Link } from "react-router-dom";
import { initials, avatarClass, nameOf } from "../../../assets/js/ui/leave-view.js";
import { useToast } from "../ui/Toast.jsx";
import { CountUp } from "../ui/motion.js";   // SD2
import { TileLink, tileTarget } from "./TileLink.jsx";   // QA-FIX2

const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

export function StatStrip({ label, children }) {
  return <section className="stat-strip" aria-label={label}>{children}</section>;
}
// hidden + permission: a stat the person may not see stays in place, hidden, with no figure (as applyPermissions left the old
// ones: a stats export then carries an empty row). note "" draws the empty delta line the old pages kept.
// SD2: dom (attendance | leave | tasks | money | approvals | alert | it) colours the stat on a dashboard; ring (0..1) draws a ring
// in its area's colour around the icon (how full: a share of a whole, e.g. days present of days so far)
function Ring({ value, icon }) {
  const c = 2 * Math.PI * 24, v = Math.max(0, Math.min(1, value));
  return (
    <div className="dh-ring" aria-hidden="true">
      <svg viewBox="0 0 56 56"><circle className="dh-ring__track" cx="28" cy="28" r="24" /><circle className="dh-ring__arc" cx="28" cy="28" r="24" strokeDasharray={`${(c * v).toFixed(1)} ${c.toFixed(1)}`} /></svg>
      {icon && <Icon d={icon} />}
    </div>
  );
}
// CH2: a KPI tile's trend, a sparkline of the recent values (the latest marked), named in words for screen readers
export function Spark({ values, label }) {
  const v = (values ?? []).filter((x) => Number.isFinite(x));
  if (v.length < 2) return null;
  const W = 72, H = 26, lo = Math.min(...v), hi = Math.max(...v);
  const pts = v.map((x, i) => [2 + (i * (W - 6)) / (v.length - 1), H - 4 - (hi === lo ? (H - 8) / 2 : ((x - lo) / (hi - lo)) * (H - 8))]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const [ex, ey] = pts.at(-1);
  return (
    <svg className="stat__spark" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <path className="stat__spark-area" d={`${d}L${ex.toFixed(1)},${H}L${pts[0][0].toFixed(1)},${H}Z`} />
      <path className="stat__spark-line" d={d} pathLength="24" />
      <circle className="stat__spark-dot" cx={ex.toFixed(1)} cy={ey.toFixed(1)} r="2.75" />
    </svg>
  );
}
// CH2: the change against the period before, as a chip: { direction: up | down | flat, text, good } (good: whether this direction is good news)
const CHIP_ARROW = { up: "↑", down: "↓", flat: "→" };
export function DeltaChip({ delta }) {
  if (!delta) return null;
  const good = delta.good ?? delta.direction === "up";
  const tone = delta.direction === "flat" ? "flat" : good ? "good" : "bad";
  return (
    <span className={`stat__chip stat__chip--${tone}`} data-delta={delta.direction}>
      <span aria-hidden="true">{CHIP_ARROW[delta.direction]}</span>
      <span className="visually-hidden">{delta.direction === "up" ? "Up" : delta.direction === "down" ? "Down" : "No change"}: </span>{delta.text}
    </span>
  );
}
// FIN (F26): rows, the rows behind the number when they are already on the page ({ title, columns, list, exportName }): the number opens them
// QA-FIX2: to, the page that lists them (TileLink.jsx): the whole tile opens it when this person may open that page
export function StatCard({ icon, tone = 1, label, value, note, noteTone = "", id, permission, hidden, dom, ring, trend, trendLabel, delta, rows = null, to }) {
  const counted = typeof value === "string" || typeof value === "number" ? <CountUp value={value} /> : value;
  const href = hidden ? null : tileTarget(to);
  return (
    <div className={href ? "stat is-link" : "stat"} data-stat={id} data-permission={permission} hidden={hidden || undefined} data-dom={dom}>
      {href && <TileLink to={href} label={label} />}
      {Number.isFinite(ring) ? <Ring value={ring} icon={icon} /> : icon && <div className={`stat__icon stat__icon--${tone}`}><Icon d={icon} /></div>}
      <div>
        <span className="stat__label">{label}</span>
        <strong className="stat__value">{rows ? <NumberOpen rows={rows} label={label}>{counted}</NumberOpen> : counted}</strong>
        {note != null && <span className={`stat__delta${noteTone ? ` stat__delta--${noteTone}` : ""}`}>{note}</span>}
        {(delta || trend) && <span className="stat__trend"><DeltaChip delta={delta} /><Spark values={trend} label={trendLabel ?? "Trend"} /></span>}
      </div>
    </div>
  );
}

export const NO_DATA = "No data in this range.";
export function EmptyState({ title = NO_DATA, text, to, linkText, icon }) {
  return (
    <div className="empty">
      {icon && <div className="empty__icon"><Icon d={icon} /></div>}
      <h3 className="empty__title">{title}</h3>
      {text && <p className="empty__text">{text}</p>}
      {to && <Link className="btn" to={to}>{linkText}</Link>}
    </div>
  );
}

export function Badge({ tone = "", dot = false, square = false, children, ...props }) {
  return <span {...props} className={["badge", tone && `badge--${tone}`, dot && "badge--dot", square && "badge--square"].filter(Boolean).join(" ")}>{children}</span>;
}
// A badge from the old pages' class strings ("badge badge--warning badge--dot"), for status maps kept in that form (round 11).
export const badgeOf = (cls = "badge") => ({ tone: /badge--(?!dot\b|square\b)([\w-]+)/.exec(cls)?.[1] ?? "", dot: /\bbadge--dot\b/.test(cls), square: /\bbadge--square\b/.test(cls) });

// Why a control can't be used, as a line of text after it (leave-view.js showReason, round 14E): the control points at it with
// aria-describedby={id}; it takes the control's permission and hidden, so it hides with it. No text: no line (round 11).
export function Reason({ id, text, permission, hidden }) {
  if (!text) return null;
  return <span className="reason" id={id} data-permission={permission} hidden={hidden || undefined}>{text}</span>;
}

// to (E1b): the name links there (a manager's team pages: the person's profile)
export function PersonCell({ userId, name, sub, to }) {
  const shown = name ?? nameOf(userId);
  return (
    <div className="table__user">
      <div className={avatarClass(userId)}>{initials(shown)}</div>
      <div>{to ? <Link className="table__user-name" to={to}>{shown}</Link> : <span className="table__user-name">{shown}</span>}<span className="table__user-sub" title={typeof sub === "string" ? sub : undefined} /* RD2: a phone card cuts it to one line (F2b); the whole of it in the title */>{sub}</span></div>
    </div>
  );
}

const CHECK = "m5 12 5 5 9-10";
export function Stepper({ steps, vertical = true, id }) {
  return (
    <ol className={`stepper${vertical ? " stepper--vertical" : ""}`} id={id}>
      {steps.map((s, i) => (
        <li key={i} className={`stepper__step${s.state ? ` is-${s.state}` : ""}`}>
          <span className="stepper__dot">{s.state === "done" ? <Icon d={CHECK} /> : String(i + 1)}</span>
          <div className="stepper__text"><strong>{s.title}</strong><small className="text-muted">{s.detail}</small></div>
        </li>
      ))}
    </ol>
  );
}

// F2: a control with nothing behind it isn't drawn (it used to toast "<what> isn't available in this demo."); the controls it hides are
// listed in the workspace's notes/react-parking-lot.md with the round that builds them.
export function NotBuilt() {
  return null;
}

// Controlled (round 10): active + onChange(index), for a page whose tabs filter one table; tabs without content draw no panels.
export function Tabs({ tabs, pill = false, active: activeProp, onChange }) {
  const [own, setOwn] = useState(0);
  const active = activeProp ?? own, setActive = onChange ?? setOwn;
  // D2a: the arrow keys, Home and End move to a tab and open it (each tab stays in the Tab order, as before).
  const onKeyDown = (e) => {
    const tabs2 = [...e.currentTarget.querySelectorAll('[role="tab"]')], i = tabs2.indexOf(document.activeElement);
    if (i < 0) return;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs2.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const j = (to + tabs2.length) % tabs2.length;
    tabs2[j].focus(); setActive(j);
  };
  return (
    <>
      <div className={`tabs${pill ? " tabs--pill" : ""}`} role="tablist" onKeyDown={onKeyDown}>
        {tabs.map((t, i) => (
          <button key={t.label} className={`tabs__tab${i === active ? " is-active" : ""}`} type="button" role="tab" aria-selected={String(i === active)}
            onClick={() => setActive(i)}>{t.label}{t.count != null && <>{" "}<span className="badge badge--count">{t.count}</span></>}</button>
        ))}
      </div>
      {tabs.some((t) => t.content !== undefined) && tabs.map((t, i) => <div key={t.label} className="tab-panel" role="tabpanel" hidden={i !== active}>{t.content}</div>)}
    </>
  );
}
