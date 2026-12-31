// The design system's charts (D2b; CH2; Round C block 3): FlowArea (everything over time), DonutList (parts of a whole), ModernBars
// (categories that don't add up) and IndiaMap, each drawing the chart-data contract
// (assets/js/data/chart-data.js): { title, unit, labels, series: [{ name, values }], empty, emptyReason }.
// This file stays in the main bundle and is small: the frame (readout, tooltip on/off, legend, "Show as table", the empty state, the
// first-view draw-in). The drawing is loaded on first use, in its own chunks: plots.jsx (hand-built SVG since CH2; no chart library)
// and IndiaPlot.jsx (the map's shapes). ChartCard.jsx is the one card frame around a chart (title, subtitle, period chip, Export).
// Every chart:
//   - says "No data for this period" (CH2), with the next step, when the contract is empty (or a chosen date range holds no value);
//   - has a readout line under the plot at every width: the point under the pointer, the tapped one, or the one picked with
//     the arrow keys (the plot is one Tab stop); before that, the latest (area) or highest (bars, donut, map) point;
//   - shows a tooltip for that point on hover, focus or tap, built from the rows the chart shows (never a row a range hides);
//   - never tells series apart by colour alone: lines are solid or dashed, fills carry a pattern, the legend names each;
//   - has an accessible name, and a data table (screen readers always have it; "Show as table" shows it on screen);
//   - draws in once, the first time it comes into view in a session (bars grow, lines draw, the donut sweeps); never under
//     reduced motion; the formats are Indian (format.js): ₹1,23,456 in words and tables, ₹1.2 L / ₹3.4 Cr on a money axis.
import { lazy, Suspense, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FilterBar, DateRange } from "../Controls.jsx";
import { ICON, Icon } from "../icons.jsx";
import { formatDay, monthShort } from "../../../../assets/js/ui/leave-view.js";
import { Swatch, cleanId } from "./patterns.jsx";
import { inr, inrCompact, percent1, motionOff } from "./format.js";
import { grouped } from "../../ui/number.js";
import "./charts.css";

const AreaPlot = lazy(() => import("./plots.jsx").then((m) => ({ default: m.AreaPlot })));
const BarPlot = lazy(() => import("./plots.jsx").then((m) => ({ default: m.BarPlot })));
const DonutListPlot = lazy(() => import("./plots.jsx").then((m) => ({ default: m.DonutListPlot })));
const IndiaPlot = lazy(() => import("./IndiaPlot.jsx"));

// CH2: the empty chart's words (the old pages' tables keep Basics.jsx's NO_DATA, "No data in this range.")
export const CHART_EMPTY = "No data for this period";
const NEXT_DEFAULT = "Try another period, or check back once records are added.";
const NEXT_RANGE = "Pick a longer date range, or press Clear All.";

// ---------- words for numbers and labels ----------
// compact: a money value as ₹1.2 L / ₹3.4 Cr (a direct label); otherwise money in full Indian grouping and percent to one decimal
export function withUnit(v, unit, compact = false) {
  if (v == null || Number.isNaN(v)) return "no value";
  if (unit === "%") return percent1(v);
  if (unit === "₹") return compact ? inrCompact(v) : inr(v);
  const n = grouped(v, 1);
  if (!unit) return n;
  return `${n} ${Math.abs(v) !== 1 ? unit : unit === "people" ? "person" : unit.endsWith("s") ? unit.slice(0, -1) : unit}`;   // Round C: 1 person
}
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;   // F1: a month ("2026-11") reads "Nov 2026"
export const labelText = (l) => (ISO.test(String(l)) ? formatDay(l, false) : MONTH.test(String(l)) ? `${monthShort(`${l}-01`)} ${String(l).slice(0, 4)}` : String(l));
// F1: two months in words, the year once when they share it: "Jun – Nov 2026", "Sep 2026 – Feb 2027"
export function monthSpan(from, to) {
  const [a, b] = [labelText(from), labelText(to)];
  return String(from).slice(0, 4) === String(to).slice(0, 4) ? `${a.slice(0, -5)} – ${b}` : `${a} – ${b}`;
}
const pct = (part, whole) => (whole ? (part / whole) * 100 : 0);
const wholeShare = (p) => (p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`);   // the donut's shares: 32%, <1%

// ---------- draw-in: once per chart per session, when it first comes into view ----------
const SEEN = new Set();
function useDrawIn(ref, key, ready) {
  const [state, setState] = useState(() => (SEEN.has(key) || motionOff() ? "done" : "wait"));
  useLayoutEffect(() => {
    if (state !== "wait" || !ready) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const go = () => { SEEN.add(key); setState("go"); };
    let io = null, gone = false;
    queueMicrotask(() => {   // POLISH-2 (H11): after the home layout has placed the card (its effect runs after this one), still before the paint
      if (gone) return;
      const r = el.getBoundingClientRect();
      if ((r.width > 0 && r.bottom > 0 && r.top < window.innerHeight) || typeof IntersectionObserver === "undefined") { flushSync(go); return; }
      io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { threshold: 0.25 });
      io.observe(el);
    });
    return () => { gone = true; io?.disconnect(); };
  }, [state, key, ready, ref]);
  useEffect(() => {
    if (state !== "go") return undefined;
    const t = setTimeout(() => setState("done"), 1500);   // the class goes once the draw is over, so a later redraw never replays it
    return () => clearTimeout(t);
  }, [state]);
  return state === "go";
}

// ---------- the frame ----------
// keyed: the active point is an index (arrow keys step through 0..count-1); a map passes keyed={false} and moves focus itself.
function Frame({ id, label, summary, empty, emptyTitle, emptyNext, above, legend, table, describe, initial, initialWord, count, keyed = true, footnote, className = "", room = null, children }) {   // POLISH-2: room, the plot's height while its code loads (the card keeps its size)
  const rid = cleanId(useId());
  const plotRef = useRef(null);
  const [active, setActive] = useState(null);
  const [tip, setTip] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const draw = useDrawIn(plotRef, id || label, !empty);
  if (empty) {
    return (
      <div className={`ds-chart ds-chart--empty ${className}`} id={id} data-chart={label}>
        {above}
        <div className="ds-chart__empty" role="status" data-no-data="">
          <span className="ds-chart__empty-icon" aria-hidden="true"><Icon d={ICON.pulse} /></span>
          <span className="ds-chart__empty-words"><strong>{emptyTitle ?? CHART_EMPTY}</strong><span className="ds-chart__next">{emptyNext}</span></span>
        </div>
      </div>
    );
  }
  const onKeyDown = (e) => {
    if (!keyed) return;
    const cur = active ?? initial ?? 0;
    const to = { ArrowRight: cur + 1, ArrowDown: cur + 1, ArrowLeft: cur - 1, ArrowUp: cur - 1, Home: 0, End: count - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(Math.min(count - 1, Math.max(0, to)));
    setTip(true);
  };
  const readout = active != null ? describe(active) : initial != null ? `${initialWord}: ${describe(initial)}` : "";
  return (
    <div className={`ds-chart ${className}`} id={id} data-chart={label}>
      {above}
      <div className="ds-chart__plot" ref={plotRef} role="group" aria-roledescription="chart" aria-label={summary} aria-describedby={`${rid}-readout`}
        tabIndex={keyed ? 0 : undefined} onKeyDown={onKeyDown}
        onFocus={(e) => { if (keyed && e.target === e.currentTarget) { if (active == null) setActive(initial ?? 0); setTip(true); } }}
        onBlur={(e) => { if (e.target === e.currentTarget) setTip(false); }}>
        <Suspense fallback={room && typeof room === "object" ? room : <div className="ds-chart__loading ds-skeleton" role="status" style={room ? { height: room, minHeight: 0 } : undefined}><span className="visually-hidden">Loading the chart…</span><span className="ds-chart__skel" aria-hidden="true"><i /><i /><i /><i /><i /></span></div>}>
          {children({ active, setActive, prefix: rid, tip, onTip: setTip, draw })}
        </Suspense>
      </div>
      <div className="ds-chart__foot">
        <p className="ds-chart__readout" id={`${rid}-readout`} aria-live="polite">{readout}</p>
        <button type="button" className="ds-chart__toggle" aria-pressed={String(showTable)} onClick={() => setShowTable((s) => !s)}>
          <Icon d={ICON.table} />Show as table
        </button>
      </div>
      {legend && <ul className="ds-chart__legend" aria-label="Legend">{legend(rid)}</ul>}
      {footnote && <p className="ds-chart__credit">{footnote}</p>}
      <div className={showTable ? "ds-chart__table-wrap" : "visually-hidden"}>
        <table className="ds-chart__table" data-export-exempt="a chart's own figures, read out to screen readers" data-filter-exempt="a chart's own figures, read out to screen readers">
          <caption>{label}</caption>
          <thead><tr>{table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{table.rows.map((r, i) => <tr key={i}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th key={k} scope="row">{c}</th>))}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

// The contract's rows: [{ label, s0, s1, ... }] for the points given (indexes into labels).
const rowsOf = (chart, idx) => idx.map((i) => Object.fromEntries([["label", chart.labels[i]], ["note", chart.notes?.[i] || null], ...chart.series.map((s, k) => [`s${k}`, s.values[i] ?? null])]));
const hasValue = (row, n) => Array.from({ length: n }, (_, k) => row[`s${k}`]).some((v) => v != null);
const pointWords = (chart, row) => `${labelText(row.label)}: ${chart.series.map((s, k) => (chart.series.length > 1 ? `${s.name} ${withUnit(row[`s${k}`], chart.unit)}` : withUnit(row[`s${k}`], chart.unit))).join(", ")}${row.note ? `, ${row.note}` : ""}`;
const seriesTable = (chart, data, labelHeader) => ({
  head: [labelHeader, ...chart.series.map((s) => (chart.unit && chart.unit !== "%" && chart.unit !== "₹" ? `${s.name} (${chart.unit})` : s.name)), ...(chart.notes ? ["Note"] : [])],
  rows: data.map((r) => [labelText(r.label), ...chart.series.map((s, k) => (r[`s${k}`] == null ? "–" : withUnit(r[`s${k}`], chart.unit === "%" || chart.unit === "₹" ? chart.unit : ""))), ...(chart.notes ? [r.note ?? ""] : [])]),
});
// CH2: a chart's figures as an export table ({ head, rows }), for ChartCard's Export (the same words as the chart's own table)
export const chartTable = (chart, labelHeader = "Item") => seriesTable(chart, rowsOf(chart, chart.labels.map((_, i) => i)), labelHeader);
const lineLegend = (chart) => (chart.series.length > 1 ? (p) => chart.series.map((s, k) => <li key={s.name}><Swatch index={k} line prefix={p} />{s.name}</li>) : null);
const fillLegend = (chart) => (chart.series.length > 1 ? (p) => chart.series.map((s, k) => <li key={s.name}><Swatch index={k} prefix={p} />{s.name}</li>) : null);

// ---------- FlowArea (Round C, block 3; was AreaChart) ----------
// Everything over time: the flowing area (plots.jsx AreaPlot). The peak (the highest value shown) is ringed and glows, and the dark
// tooltip sits on it until the pointer, a tap or the keys pick another point. Two or more series are layered, with a legend. All zeros:
// the line lies on the baseline with the calm note (calm). dateFilter: the labels are ISO dates; a FilterBar above picks a range
// (presets, Custom) with Clear All. today: ISO, the presets' end. line (CH2): a value over time (a book value), the line without the fill.
export function FlowArea({ chart, id, label = chart.title, height = 260, dateFilter = false, today, labelHeader = "Date", line = false, emptyNext, calm = "Nothing in this period yet." }) {
  const [range, setRange] = useState({ preset: "", from: "", to: "" });
  const idx = useMemo(() => chart.labels.map((_, i) => i).filter((i) => !range.preset || !range.from || !range.to || (chart.labels[i] >= range.from && chart.labels[i] <= range.to)), [chart, range]);
  const data = useMemo(() => rowsOf(chart, idx), [chart, idx]);
  const n = chart.series.length;
  // all zeros (Round C, block 3) are not "no data": the line lies on the baseline with the calm note, never the empty card
  const allZero = data.some((r) => hasValue(r, n)) && data.every((r) => Array.from({ length: n }, (_, k) => r[`s${k}`]).every((v) => v == null || v === 0));
  const empty = (Boolean(chart.empty) && !allZero) || !data.some((r) => hasValue(r, n));
  const last = data.map((r, i) => (hasValue(r, n) ? i : -1)).filter((i) => i >= 0).at(-1);
  // the peak: the row holding the highest value of any series, the latest of equals (none when every value is 0)
  const peak = useMemo(() => { let b = null, bv = 0; data.forEach((r, i) => { for (let k = 0; k < n; k++) { const v = r[`s${k}`]; if (v != null && v > 0 && v >= bv) { bv = v; b = i; } } }); return b; }, [data, n]);
  const above = dateFilter ? (
    <FilterBar label={`${label}: date range`} active={Boolean(range.preset)} onClearAll={() => setRange({ preset: "", from: "", to: "" })}>
      <DateRange value={range} onChange={setRange} today={today} />
    </FilterBar>
  ) : null;
  const span = data.length ? `${labelText(data[0].label)} to ${labelText(data.at(-1).label)}` : "";
  return (
    <Frame id={id} label={label} empty={empty} emptyNext={emptyNext ?? (range.preset ? NEXT_RANGE : chart.emptyReason || NEXT_DEFAULT)} above={above}
      className={`ds-chart--area ds-chart--flow${line ? " ds-chart--line" : ""}`} count={data.length} initial={peak ?? last} initialWord={peak != null ? "Peak" : "Latest"}
      summary={`${label}: ${line ? "line" : "area"} chart, ${data.length} ${data.length === 1 ? "point" : "points"}${span ? `, ${span}` : ""}; ${chart.series.map((s) => s.name).join(" and ")}. Arrow keys read each point.`}
      describe={(i) => pointWords(chart, data[i])} room={height} legend={lineLegend(chart)} table={seriesTable(chart, data, labelHeader)}>
      {({ active, setActive, prefix, tip, onTip, draw }) => <AreaPlot data={data} series={chart.series} unit={chart.unit} active={active} onActive={setActive} tip={tip} onTip={onTip} draw={draw}
        height={height} prefix={prefix} labelText={labelText} withUnit={withUnit} line={line} peak={peak} calm={calm} />}
    </Frame>
  );
}

// ---------- ModernBars (Round C, block 3; was BarChart) ----------
// Categories that don't add up to a whole (a count per person, by status). horizontal: bars run left to right with the labels beside
// them (long names); stacked: series on top of each other. latest (F1): the labels are in time order, so the readout starts at the
// latest point with a value, not the highest.
export function ModernBars({ chart, id, label = chart.title, height, horizontal = false, stacked = false, labelHeader = "Item", latest = false, emptyNext }) {
  const data = useMemo(() => rowsOf(chart, chart.labels.map((_, i) => i)), [chart]);
  const n = chart.series.length;
  const empty = Boolean(chart.empty) || !data.some((r) => hasValue(r, n));
  const totals = data.map((r) => chart.series.reduce((t, _, k) => t + (r[`s${k}`] ?? 0), 0));
  const top = totals.indexOf(Math.max(...totals));
  const last = data.map((r, i) => (hasValue(r, n) ? i : -1)).filter((i) => i >= 0).at(-1);
  const h = height ?? (horizontal ? Math.max(120, data.length * (n > 1 && !stacked ? 18 * n + 14 : 34) + 40) : 260);
  return (
    <Frame id={id} label={label} empty={empty} emptyNext={emptyNext ?? (chart.emptyReason || NEXT_DEFAULT)} className="ds-chart--bar" count={data.length}
      initial={latest ? last ?? null : top >= 0 ? top : null} initialWord={latest ? "Latest" : "Highest"}
      summary={`${label}: ${stacked ? "stacked " : n > 1 ? "grouped " : ""}bar chart, ${data.length} ${data.length === 1 ? "bar" : "bars"}${n > 1 ? ` of ${chart.series.map((s) => s.name).join(" and ")}` : ""}. Arrow keys read each bar.`}
      describe={(i) => pointWords(chart, data[i]) + (stacked && n > 1 ? `; total ${withUnit(totals[i], chart.unit)}` : "")}
      room={h} legend={fillLegend(chart)} table={seriesTable(chart, data, labelHeader)}>
      {({ active, setActive, prefix, tip, onTip, draw }) => <BarPlot data={data} series={chart.series} unit={chart.unit} active={active} onActive={setActive} tip={tip} onTip={onTip} draw={draw}
        height={h} horizontal={horizontal} stacked={stacked} prefix={prefix} labelText={labelText} withUnit={withUnit} labelAt={latest ? "latest" : "top"} />}
    </Frame>
  );
}

// ---------- DonutList (Round C, block 3, design B; was DonutChart) ----------
// Parts of a whole, one series: the ring with the total in its middle (caption: what it counts) and the list beside it, biggest first;
// at most 7 parts: the 6 biggest, then the 7th or "Others" (the rest added up, its names under its row). The table lists every part.
// emptyTitle: the words when nothing is there yet ("No people yet"); all zero is empty.
const OTHERS = "Others";
export function DonutList({ chart, id, label = chart.title, labelHeader = "Item", emptyNext, emptyTitle, caption = "" }) {
  const values = chart.series[0]?.values ?? [];
  const all = useMemo(() => chart.labels.map((l, i) => ({ label: l, labelWords: labelText(l), value: values[i] ?? 0 })).filter((d) => d.value > 0).sort((a, b) => b.value - a.value), [chart, values]);
  const data = useMemo(() => (all.length <= 7 ? all
    : [...all.slice(0, 6), { label: OTHERS, labelWords: OTHERS, value: all.slice(6).reduce((t, d) => t + d.value, 0), members: all.slice(6).map((d) => d.labelWords) }]), [all]);
  // the table: every part, biggest first, a part with nothing (no slice) at the end with 0
  const rowsAll = useMemo(() => [...all, ...chart.labels.map((l, i) => ({ label: l, labelWords: labelText(l), value: values[i] ?? 0 })).filter((d) => !(d.value > 0)).map((d) => ({ ...d, value: 0 }))], [all, chart, values]);
  const total = all.reduce((t, d) => t + d.value, 0);
  const empty = Boolean(chart.empty) || total === 0;
  const words = (i) => `${data[i].labelWords}: ${withUnit(data[i].value, chart.unit)} (${wholeShare(pct(data[i].value, total))})${data[i].members ? `: ${data[i].members.join(", ")}` : ""}`;
  return (
    <Frame id={id} label={label} empty={empty} emptyTitle={emptyTitle} emptyNext={emptyNext ?? (chart.emptyReason || NEXT_DEFAULT)} className="ds-chart--donutlist" count={data.length} initial={empty ? null : 0} initialWord="Largest"
      summary={`${label}: donut chart, ${data.length} ${data.length === 1 ? "part" : "parts"}, ${withUnit(total, chart.unit)} in all. Arrow keys read each part.`}
      describe={words}
      room={<div className="ds-chart__loading ds-chart__loading--donut ds-plot--donutlist" role="status"><span className="visually-hidden">Loading the chart…</span><span className="ds-donut__ring ds-skeleton" aria-hidden="true" />
        <ul className="ds-donut__list" aria-hidden="true">{data.map((d) => <li key={d.label} className="ds-donut__row"><i className="ds-donut__dot ds-skeleton" /><span className="ds-donut__name ds-skeleton">&nbsp;</span></li>)}</ul></div>}
      table={{ head: [labelHeader, chart.unit && chart.unit !== "%" && chart.unit !== "₹" ? chart.unit[0].toUpperCase() + chart.unit.slice(1) : chart.series[0]?.name ?? "Value", "Share"],
        rows: rowsAll.map((d) => [d.labelWords, withUnit(d.value, chart.unit === "₹" ? "₹" : ""), percent1(pct(d.value, total))]) }}>
      {({ active, setActive, prefix, tip, onTip, draw }) => <DonutListPlot data={data} total={total} unit={chart.unit} active={active} onActive={setActive} tip={tip} onTip={onTip} draw={draw}
        prefix={prefix} withUnit={withUnit} caption={caption} />}
    </Frame>
  );
}

// ---------- IndiaMap ----------
// labels are state or union-territory names as the map names them (see IndiaPlot.jsx: STATE_NAMES); one series. Colour steps:
// five equal bands from 0 to a round maximum, in the legend with their numbers; a state with no value is hatched ("No data").
function niceStep(x) {
  if (x <= 1) return 1;
  const p = 10 ** Math.floor(Math.log10(x));
  return [1, 2, 5, 10].map((m) => m * p).find((s) => s >= x);
}
export function IndiaMap({ chart, id, label = chart.title, labelHeader = "State", emptyNext }) {
  const values = chart.series[0]?.values ?? [];
  const byName = useMemo(() => new Map(chart.labels.map((l, i) => [l, values[i]]).filter(([, v]) => v != null)), [chart, values]);
  const max = Math.max(0, ...byName.values());
  const step = niceStep(Math.ceil(max / 5));
  const bands = Array.from({ length: 5 }, (_, i) => [i ? i * step + (Number.isInteger(step) ? 1 : 0) : 0, (i + 1) * step]);
  const bandOf = (v) => (v <= 0 ? 0 : Math.min(4, Math.ceil(v / step) - 1));
  const empty = Boolean(chart.empty) || byName.size === 0;
  const sorted = [...byName.entries()].sort((a, b) => b[1] - a[1]);
  const words = (name) => (byName.has(name) ? `${name}: ${withUnit(byName.get(name), chart.unit)}` : `${name}: no data`);
  return (
    <Frame id={id} label={label} empty={empty} emptyNext={emptyNext ?? (chart.emptyReason || NEXT_DEFAULT)} className="ds-chart--map" keyed={false} count={0} initial={sorted[0]?.[0] ?? null} initialWord="Highest"
      summary={`${label}: map of India, ${byName.size} ${byName.size === 1 ? "state" : "states"} with data. Tab to a state, then the arrow keys move between states.`}
      describe={words} footnote="Map shapes: MapSVG, CC BY 4.0 (the @svg-maps/india package)."
      legend={(p) => [
        ...bands.map(([lo, hi], i) => <li key={i}><span className="ds-chart__band" style={{ background: `var(--ds-seq-${i + 1})` }} aria-hidden="true" />{`${grouped(lo, 1)}–${grouped(hi, 1)}`}</li>),
        <li key="none"><span className="ds-chart__band ds-chart__band--none" aria-hidden="true" />No data</li>,
      ]}
      table={{ head: [labelHeader, chart.unit && chart.unit !== "%" && chart.unit !== "₹" ? `${chart.series[0]?.name ?? "Value"} (${chart.unit})` : chart.series[0]?.name ?? "Value"],
        rows: sorted.map(([name, v]) => [name, withUnit(v, chart.unit === "%" || chart.unit === "₹" ? chart.unit : "")]) }}>
      {({ active, setActive, prefix }) => <IndiaPlot values={byName} bandOf={bandOf} describe={words} active={active} onActive={setActive} prefix={prefix} />}
    </Frame>
  );
}