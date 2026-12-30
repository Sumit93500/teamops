// RD1 (STEP 3): the redesign's shared pieces, built once (design/rd1.css draws them; design-ref/*.html is the spec). The older ones that
// already do the job are re-exported, not rebuilt: Segmented (Controls.jsx), Dialog (Modal.jsx), Toast (ui/Toast.jsx), Confirm.
//   Card           a titled surface; the title and its "All approvals ->" link go to the page only when the person may open it
//   StatTile       a number with its label, an optional sparkline and a line under it; a link only when the role may open `to` (QA-FIX2's
//                  tileTarget + TileLink): the arrow cue, a 2 px lift on hover, the focus ring, Enter and Space; else a plain tile
//   Chip           a small label with a tone; the tone is never the only cue (an icon or the words carry it)
//   Avatar, AvatarStack   initials on a calm neutral (no per-person colours); a stack with "+N"
//   ProgressBar    a bar with its value in words (role progressbar)
//   Steps          the numbered steps of a process: done (a tick), current, to do
//   Sparkline      a 7-point line; a missing day is a gap, never a zero
//   Popover        a small panel on hover, keyboard focus and a tap; Esc closes
//   EmptyState     a calm line and the next step;  Skeleton: the loading shape
//   Select         a labelled native select styled as a pill (keyboard and screen readers as any select)
import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TileLink, tileTarget } from "./TileLink.jsx";
import { initialsFrom } from "../shell/media.js";
export { Segmented } from "./Controls.jsx";
export { default as Dialog } from "./Modal.jsx";
export { useToast } from "../ui/Toast.jsx";
export { useConfirm } from "./Confirm.jsx";

export const Icon = ({ d, cls = "icon" }) => <svg className={cls} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// the link only when the person may open its page
export function MaybeLink({ to, className, children, ...rest }) {
  const target = tileTarget(to);
  return target ? <Link className={className} to={target} {...rest}>{children}</Link> : <span className={className}>{children}</span>;
}

export function Card({ id, title, count, link, linkText, extra, className = "", children, labelledBy }) {
  const tid = `${id}-title`;
  const target = tileTarget(link);
  return (
    <section className={`rd-card ${className}`} id={id} aria-labelledby={labelledBy ?? tid}>
      {(title || extra) && (
        <header className="rd-card__head">
          <h2 className="rd-card__title" id={tid}>{target ? <Link to={target} className="rd-card__title-link">{title}</Link> : title}{count ? <span className="rd-badge" aria-label={`${count} waiting`}>{count}</span> : null}</h2>
          {extra}
          {target && linkText ? <Link className="rd-card__link" to={target}>{linkText}</Link> : null}
        </header>
      )}
      {children}
    </section>
  );
}

export function Sparkline({ values, label, width = 64, height = 20, tone }) {
  const nums = values.filter((v) => v !== null && v !== undefined);
  if (nums.length < 2) return null;
  const max = Math.max(...nums), min = Math.min(...nums), span = max - min || 1, step = width / (values.length - 1);
  const y = (v) => height - 2 - ((v - min) / span) * (height - 4);
  // a gap: the line breaks where a day is missing
  const parts = [];
  let cur = [];
  values.forEach((v, i) => { if (v === null || v === undefined) { if (cur.length) parts.push(cur); cur = []; } else cur.push(`${Math.round(i * step)},${Math.round(y(v) * 10) / 10}`); });
  if (cur.length) parts.push(cur);
  return (
    <svg className="rd-spark" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} style={tone ? { "--c": `var(--${tone})` } : undefined}>
      {parts.map((p, i) => (p.length > 1 ? <polyline key={i} points={p.join(" ")} /> : <circle key={i} cx={p[0].split(",")[0]} cy={p[0].split(",")[1]} r="1.5" />))}
    </svg>
  );
}

// tone: ok | wa | lv | mut (the status colour of the number's thin edge and sparkline); sub: { text, good } (good true: the wanted way)
export function StatTile({ id, label, value, to, tone = "mut", sub, spark, sparkLabel, note, className = "" }) {
  const target = tileTarget(to);
  return (
    <div className={`rd-stat${target ? " is-link" : ""} ${className}`} id={id} data-stat={id} data-tone={tone} style={{ "--c": `var(--${tone})` }}>
      <small className="rd-stat__label">{label}</small>
      <div className="rd-stat__row"><b className="rd-stat__value" data-num>{value}</b>{spark ? <Sparkline values={spark} label={sparkLabel ?? `${label}, the last 7 days`} tone={tone} /> : null}</div>
      {sub ? <div className={`rd-stat__sub${sub.good === true ? " is-good" : sub.good === false ? " is-bad" : ""}`}>{sub.good === true ? <span className="visually-hidden">Better: </span> : sub.good === false ? <span className="visually-hidden">Worse: </span> : null}{sub.text}</div> : null}
      {note ? <div className="rd-stat__note">{note}</div> : null}
      {target ? <TileLink to={target} label={label} /> : null}{/* QA-FIX2's tile link; its arrow is placed by rd1.css */}
    </div>
  );
}

export const Chip = ({ tone = "", icon, children, ...rest }) => <span className={`rd-chip${tone ? ` rd-chip--${tone}` : ""}`} {...rest}>{icon ? <Icon d={icon} /> : null}{children}</span>;

export function Avatar({ id, name, size = "md", accent = false }) {
  return <span className={`rd-av rd-av--${size}${accent ? " rd-av--accent" : ""}`} data-person={id} title={name} aria-hidden="true">{initialsFrom(name)}</span>;
}
export function AvatarStack({ people, more = 0, label }) {
  return (
    <div className="rd-avs" role="img" aria-label={label ?? people.map((p) => p.name).join(", ")}>
      {people.map((p) => <Avatar key={p.id} id={p.id} name={p.name} size="sm" />)}
      {more > 0 && <span className="rd-av rd-av--sm rd-av--accent" aria-hidden="true">+{more}</span>}
    </div>
  );
}

export function ProgressBar({ value, max = 100, label, tone = "ac", id }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div className="rd-progress" id={id} role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.round(value)} aria-label={label} style={{ "--c": `var(--${tone})` }}>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Steps({ steps, id, label }) {
  return (
    <ol className="rd-steps" id={id} aria-label={label}>
      {steps.map((s, i) => (
        <li key={s.name} className={`rd-step rd-step--${s.state}`} aria-current={s.state === "current" ? "step" : undefined}>
          <span className="rd-step__dot" aria-hidden="true">{s.state === "done" ? "✓" : i + 1}</span>
          <span className="rd-step__name">{s.name}<span className="visually-hidden">{s.state === "done" ? ", done" : s.state === "current" ? ", now" : ", to do"}</span></span>
        </li>
      ))}
    </ol>
  );
}

// a small panel: opens on hover and keyboard focus of its trigger, and on a tap; Esc, a tap elsewhere or leaving it closes (the focus stays)
export function Popover({ trigger, label, children, className = "" }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  return (
    <span className={`rd-pop ${className}`} ref={ref} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.stopPropagation(); setOpen(false); } }}>
      <button type="button" className="rd-pop__trigger" aria-expanded={String(open)} aria-describedby={open ? id : undefined} aria-label={label}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onClick={() => setOpen(true)}>{trigger}</button>
      {open && <span className="rd-pop__panel" role="tooltip" id={id}>{children}</span>}
    </span>
  );
}

export function EmptyState({ title, text, id }) {
  return <div className="rd-empty" id={id} role="status"><strong>{title}</strong>{text ? <span>{text}</span> : null}</div>;
}
export const Skeleton = ({ lines = 3 }) => <div className="rd-skel" aria-hidden="true">{Array.from({ length: lines }, (_, i) => <i key={i} />)}</div>;

export function Select({ id, label, value, onChange, options, allLabel }) {
  return (
    <label className="rd-select">
      <span className="visually-hidden">{label}</span>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{allLabel}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}