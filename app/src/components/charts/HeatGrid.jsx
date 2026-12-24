// CH2: a heat grid, month by day (rows: months, oldest first; columns: days 1-31). Two kinds:
//   kinds  each day has a kind (attendance: present, late, half, leave, absent, off; "none" draws an empty cell); each kind has a colour
//          AND a mark (late a dot, half the lower half, leave hatched, absent crossed), so colour is never the only cue
//   scale  each day has a value (people on leave); five steps of the accent, 0 the quietest
// One Tab stop: the arrow keys move a day at a time (Home / End: the month's ends), a pointer or a tap picks a day; the day is read out
// in the line under the grid and in a tooltip. Every cell also has its words (aria-label), and the legend names the kinds or steps.
// Fits a phone: the columns share the width (no sideways scroll), labels 11 px and up.
import { useId, useState } from "react";
import { monthShort } from "../../../../assets/js/ui/leave-view.js";
import { cleanId } from "./patterns.jsx";

const levelOf = (v, max) => (!v ? 0 : max <= 4 ? Math.min(4, v) : Math.min(4, Math.ceil((v / max) * 4)));

export function HeatGrid({ id, label, months, kinds = null, unitWords = "", empty = false, emptyText = "No days to show yet." }) {
  const rid = cleanId(useId());
  const [active, setActive] = useState(null);   // [row, col]
  const [tip, setTip] = useState(false);
  const max = kinds ? 0 : Math.max(0, ...months.flatMap((m) => m.days.map((d) => d.value ?? 0)));
  const at = (r, c) => months[r]?.days[c] ?? null;
  const lastCell = months.length ? [months.length - 1, Math.max(0, months.at(-1).days.length - 1)] : null;
  if (empty || !months.some((m) => m.days.length)) {
    return <div className="ds-heat ds-heat--empty" id={id}><p className="ds-heat__none" role="status">{emptyText}</p></div>;
  }
  const move = (e) => {
    const [r, c] = active ?? lastCell;
    const len = (row) => months[row]?.days.length ?? 0;
    const to = { ArrowRight: [r, c + 1], ArrowLeft: [r, c - 1], ArrowDown: [r + 1, c], ArrowUp: [r - 1, c], Home: [r, 0], End: [r, len(r) - 1] }[e.key];
    if (!to) return;
    e.preventDefault();
    let [nr, nc] = to;
    nr = Math.max(0, Math.min(months.length - 1, nr));
    nc = Math.max(0, Math.min(len(nr) - 1, nc));
    if (len(nr) === 0) return;
    setActive([nr, nc]);
    setTip(true);
  };
  const cur = active ? at(...active) : null;
  const latest = lastCell ? at(...lastCell) : null;
  return (
    <div className="ds-heat" id={id} data-heat={kinds ? "kinds" : "scale"}>
      <div className="ds-heat__grid" role="grid" aria-label={label} aria-describedby={`${rid}-read`} tabIndex={0} onKeyDown={move}
        onFocus={(e) => { if (e.target === e.currentTarget) { if (!active) setActive(lastCell); setTip(true); } }} onBlur={() => setTip(false)} onPointerLeave={() => setTip(false)}>
        <div className="ds-heat__row ds-heat__row--head" role="row" aria-hidden="true">
          <span className="ds-heat__month" />
          {Array.from({ length: 31 }, (_, i) => <span key={i} className="ds-heat__day">{[1, 8, 15, 22, 29].includes(i + 1) ? i + 1 : ""}</span>)}
        </div>
        {months.map((m, r) => (
          <div className="ds-heat__row" role="row" key={m.key}>
            <span className="ds-heat__month" role="rowheader">{`${monthShort(`${m.key}-01`)}${r === 0 || m.key.endsWith("-01") ? ` ${m.key.slice(2, 4)}` : ""}`}</span>
            {m.days.map((d, c) => {
              const on = active && active[0] === r && active[1] === c;
              return (
                <span key={d.date} role="gridcell" className={`ds-heat__cell${on ? " is-active" : ""}`} aria-label={d.words} aria-selected={on ? "true" : undefined}
                  data-date={d.date} data-kind={kinds ? d.kind : undefined} data-level={kinds ? undefined : levelOf(d.value, max)}
                  onPointerEnter={() => { setActive([r, c]); setTip(true); }} onPointerDown={() => { setActive([r, c]); setTip(true); }}>
                  {on && tip && <span className="ds-heat__tip" aria-hidden="true" data-tip="">{d.words}</span>}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <p className="ds-heat__read" id={`${rid}-read`} aria-live="polite">{cur ? cur.words : latest ? `Latest: ${latest.words}` : ""}</p>
      <ul className="ds-heat__legend" aria-label="Legend">
        {kinds
          ? kinds.map((k) => <li key={k.key}><span className="ds-heat__cell ds-heat__cell--key" data-kind={k.key} aria-hidden="true" />{k.label}</li>)
          : [0, 1, 2, 3, 4].map((l) => <li key={l}><span className="ds-heat__cell ds-heat__cell--key" data-level={l} aria-hidden="true" />{l === 0 ? "None" : max <= 4 ? `${l}${l === 4 ? "+" : ""}` : `up to ${Math.ceil((l / 4) * max)}`}</li>)}
        {!kinds && unitWords && <li className="ds-heat__unit">{unitWords}</li>}
      </ul>
    </div>
  );
}