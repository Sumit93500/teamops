// CH2: the drawings behind Charts.jsx, hand-built SVG (no chart library), loaded on first use in their own chunk. They only draw:
// the frame owns the readout, the legend, the table and the tooltip's on/off. The active point comes in as `active` (an index) and
// goes out through onActive (pointer over, tap or click); onTip(true) asks the frame to show the tooltip.
//   - a light grid, a clean baseline, round ticks (format.js: ₹1.2 L / ₹3.4 Cr on a money axis), 4px rounded data ends, square at
//     the baseline; a 2px surface gap between stacked parts; soft area gradients; one direct label (the latest or highest point)
//   - the tooltip is built from `data`, the rows the frame shows (a date range's rows only), so it never says what the table doesn't
//   - Round C, block 3: AreaPlot is the flowing area (FlowArea: the curve, the peak's halo and ring, the dark tooltip on the peak
//     at rest), DonutListPlot is the ring with its total and list (DonutList; the old DonutPlot is gone)
//   - draw-in (draw = true, the frame's first view): columns grow from the baseline, lines draw (rt2-draw in a mask), the donut
//     sweeps (rt2-draw in a mask) and its total counts up; transforms, opacity and rt2-draw only; motion.css's rules stop it all
//     under reduced motion and pause it while the tab is hidden
// Colours are the theme's tokens (--ds-chart-N: series 1 the accent, then the validated fixed order); each series also has a
// pattern (fills) or a dash (lines). This chunk imports nothing of the app's but patterns.jsx and format.js (no imports of their own).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PatternDefs, colorVar, dashFor } from "./patterns.jsx";
import { axisFormat, niceScale, motionOff } from "./format.js";
import { grouped } from "../../ui/number.js";   // POLISH-2 (H6)

const CH = 7;          // a 12px label's average character width
const cut = (s, n) => (s.length > n ? `${s.slice(0, Math.max(1, n - 1))}…` : s);
const rounded = (n) => Math.round(n * 10) / 10;

// The plot's width, measured before paint and on every resize
function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const set = () => setW(Math.round(el.clientWidth));
    set();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(set);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return [ref, w];
}

// A number that counts up once (the donut's total) when the chart draws in
function useCountUp(target, on) {
  const [v, setV] = useState(on ? 0 : target);
  useEffect(() => {
    if (!on || motionOff()) { setV(target); return undefined; }
    let raf = 0;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 600);
      setV(target * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, on]);
  return v;
}

// A bar with its data end rounded (r 4) and its baseline end square; dir: up, down, right, left (where the data end points)
function barPath(x, y, w, h, dir, r0 = 4) {
  if (w <= 0 || h <= 0) return "";
  const r = Math.min(r0, (dir === "up" || dir === "down" ? w : h) / 2, dir === "up" || dir === "down" ? h : w);
  const R = rounded;
  if (dir === "up") return `M${R(x)},${R(y + h)}V${R(y + r)}Q${R(x)},${R(y)} ${R(x + r)},${R(y)}H${R(x + w - r)}Q${R(x + w)},${R(y)} ${R(x + w)},${R(y + r)}V${R(y + h)}Z`;
  if (dir === "down") return `M${R(x)},${R(y)}V${R(y + h - r)}Q${R(x)},${R(y + h)} ${R(x + r)},${R(y + h)}H${R(x + w - r)}Q${R(x + w)},${R(y + h)} ${R(x + w)},${R(y + h - r)}V${R(y)}Z`;
  if (dir === "right") return `M${R(x)},${R(y)}H${R(x + w - r)}Q${R(x + w)},${R(y)} ${R(x + w)},${R(y + r)}V${R(y + h - r)}Q${R(x + w)},${R(y + h)} ${R(x + w - r)},${R(y + h)}H${R(x)}Z`;
  return `M${R(x + w)},${R(y)}H${R(x + r)}Q${R(x)},${R(y)} ${R(x)},${R(y + r)}V${R(y + h - r)}Q${R(x)},${R(y + h)} ${R(x + r)},${R(y + h)}H${R(x + w)}Z`;
}
// square (no rounding): an inner stacked part
const rectPath = (x, y, w, h) => (w > 0 && h > 0 ? `M${rounded(x)},${rounded(y)}h${rounded(w)}v${rounded(h)}h${rounded(-w)}Z` : "");

// A smooth line through the points that never overshoots them (monotone cubic, Fritsch-Carlson)
function monotone(pts) {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M${rounded(pts[0][0])},${rounded(pts[0][1])}`;
  const dx = [], m = [], t = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = pts[i + 1][0] - pts[i][0]; m[i] = dx[i] ? (pts[i + 1][1] - pts[i][1]) / dx[i] : 0; }
  t[0] = m[0]; t[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = `M${rounded(pts[0][0])},${rounded(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3;
    d += `C${rounded(pts[i][0] + h)},${rounded(pts[i][1] + h * t[i])} ${rounded(pts[i + 1][0] - h)},${rounded(pts[i + 1][1] - h * t[i + 1])} ${rounded(pts[i + 1][0])},${rounded(pts[i + 1][1])}`;
  }
  return d;
}

// The tooltip: what the active point holds, in words, from the shown rows only
// dark (Round C, block 3): the dark bubble with a pointer at the point (FlowArea, DonutList), one line of words
function Tip({ x, y, w, title, lines, below = false, dark = false }) {
  // kept inside the plot by its own measured width (POLISH-2 finish: a bubble wider than the 168 px assumed before ran past its card)
  const ref = useRef(null);
  const [half, setHalf] = useState(84);
  const words = `${title}|${lines.map((l) => `${l.name ?? ""} ${l.value}`).join("|")}`;
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const set = () => setHalf(Math.max(84, Math.ceil(el.offsetWidth / 2)));
    set();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(set);   // the web font can arrive after the words
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [words]);
  const left = Math.min(Math.max(x, half), Math.max(half, w - half));
  return (
    <div ref={ref} className={`ds-plot__tip${dark ? " ds-plot__tip--dark" : ""}${below ? " ds-plot__tip--below" : ""}`} style={{ left, top: y, "--tip-dx": `${rounded(x - left)}px` }} aria-hidden="true" data-tip="">
      <strong className="ds-plot__tip-title">{title}</strong>
      {lines.map((l, i) => (
        <span className="ds-plot__tip-row" key={i}>
          {l.swatch != null && <i className="ds-plot__tip-key" style={{ background: colorVar(l.swatch) }} />}
          {l.name && <span className="ds-plot__tip-name">{l.name}</span>}
          <b className="ds-plot__tip-value">{l.value}</b>
        </span>
      ))}
    </div>
  );
}

// The grid, the ticks and the baseline of a cartesian plot (vertical: values up the left; horizontal: values along the bottom)
function Grid({ scale, fmt, horizontal, box, pos }) {
  return (
    <g className="ds-plot__grid" aria-hidden="true">
      {scale.ticks.map((v) => (horizontal ? (
        <g key={v}>
          <line className="ds-plot__gridline" x1={pos(v)} x2={pos(v)} y1={box.top} y2={box.bottom} />
          <text className="ds-plot__tick ds-plot__tick--value" x={pos(v)} y={box.bottom + 16} textAnchor="middle">{fmt(v)}</text>
        </g>
      ) : (
        <g key={v}>
          <line className="ds-plot__gridline" x1={box.left} x2={box.right} y1={pos(v)} y2={pos(v)} />
          <text className="ds-plot__tick ds-plot__tick--value" x={box.left - 8} y={pos(v)} textAnchor="end" dominantBaseline="central">{fmt(v)}</text>
        </g>
      )))}
      {scale.min < 0 && (horizontal
        ? <line className="ds-plot__zero" x1={pos(0)} x2={pos(0)} y1={box.top} y2={box.bottom} />
        : <line className="ds-plot__zero" x1={box.left} x2={box.right} y1={pos(0)} y2={pos(0)} />)}
    </g>
  );
}
const valueWidth = (fmt, ticks) => Math.max(28, ...ticks.map((v) => fmt(v).length * CH)) + 10;

// Which category labels fit along the bottom: every k-th, the first and the last kept
function everyNth(n, room, longest) {
  const k = Math.max(1, Math.ceil((Math.min(longest, 12) * CH + 10) / Math.max(1, room)));
  const f = (i) => i === 0 || i === n - 1 || (i % k === 0 && n - 1 - i >= k);   // the last label (drawn to its left) keeps a whole step clear
  f.k = k;   // RD2: the step, so an extra label (the peak) can keep its neighbours a step away
  return f;
}

const hitProps = (i, onActive, onTip) => ({
  onPointerEnter: () => { onActive(i); onTip(true); },
  onPointerMove: () => { onActive(i); onTip(true); },
  onPointerDown: () => { onActive(i); onTip(true); },
});

// ---------- FlowPlot (Round C, block 3: the flowing area for everything over time; line = true: the line alone, no fill) ----------
// A monotone cubic curve (Fritsch-Carlson: never below the baseline or above the highest value between points), 3 px, round caps; a soft
// vertical gradient from the series colour (about 0.38 at the line to 0 at the baseline; layered series lighter); a light dashed grid
// (3 4), a solid baseline, 3 round value ticks, the labels along the bottom with the peak's darker. The highest point has a glowing dot (a
// halo that pulses on its own layer, 2.4 s) and a ring; the others show a ring on hover or focus. The tooltip is a dark bubble with a
// pointer ("Sep 2026 · 7 requests"): on the peak when the chart first appears, then where the pointer, a tap or the keys are; it is built
// from the shown rows only. An all-zero series lies on the baseline with a calm note and no peak.
export function AreaPlot({ data, series, unit, active, onActive, onTip = () => {}, tip = false, height, prefix, labelText, withUnit, draw = false, line = false, peak = null, calm = "" }) {
  const [ref, w] = useWidth();
  const n = data.length;
  const vals = data.flatMap((r) => series.map((_, k) => r[`s${k}`])).filter((v) => v != null);
  const allZero = vals.length > 0 && vals.every((v) => v === 0);
  const scale = niceScale(Math.min(0, ...vals), Math.max(0, ...vals), 2, unit !== "₹" && unit !== "%" && vals.every((v) => Number.isInteger(v)));
  const fmt = axisFormat(unit, scale.ticks);
  const box = { left: valueWidth(fmt, scale.ticks), right: Math.max(0, w - 18), top: 16, bottom: height - 28 };
  const y = (v) => box.bottom - ((v - scale.min) / (scale.max - scale.min || 1)) * (box.bottom - box.top);
  const x = (i) => (n === 1 ? (box.left + box.right) / 2 : box.left + (i / (n - 1)) * (box.right - box.left));
  const base = y(Math.max(0, scale.min));
  const longest = Math.max(1, ...data.map((r) => labelText(r.label).length));
  const shows = everyNth(n, n > 1 ? (box.right - box.left) / (n - 1) : 999, longest);
  // POLISH-2 (H11): the first and last labels stand under their points like the others (they ran into their neighbours); only one with no room beside the plot turns inward
  const half = longest * 3.3, anchorAt = (i) => (n > 1 && i === 0 && half > box.left ? "start" : n > 1 && i === n - 1 && half > 34 ? "end" : "middle");
  const lines = series.map((_, k) => {
    // a gap in the values breaks the line into runs
    const runs = [];
    let run = [];
    data.forEach((r, i) => { const v = r[`s${k}`]; if (v == null) { if (run.length) runs.push(run); run = []; } else run.push([x(i), y(v), i]); });
    if (run.length) runs.push(run);
    return runs;
  });
  const a = tip && active != null && data[active] ? active : null;   // picked while the pointer or the focus is on the plot; else the peak
  const p = allZero ? null : peak;
  const pk = p != null && data[p] ? series.map((_, k) => k).reduce((b, k) => ((data[p][`s${k}`] ?? -Infinity) > (data[p][`s${b}`] ?? -Infinity) ? k : b), 0) : null;
  const topAt = (i) => Math.min(...series.map((_, k) => (data[i][`s${k}`] == null ? box.bottom : y(data[i][`s${k}`]))));
  const layered = series.length > 1;
  return (
    <div className={`ds-plot ds-plot--area ds-plot--flow${draw ? " is-drawing" : ""}`} ref={ref} style={{ height }} data-peak={p ?? undefined} onPointerLeave={(e) => { if (e.pointerType === "mouse") onActive(null); }}>
      {w > 0 && (
        <svg className="ds-plot__svg" width={w} height={height} viewBox={`0 0 ${w} ${height}`} aria-hidden="true" focusable="false">
          <defs>
            {series.map((_, i) => (
              <linearGradient key={i} id={`${prefix}-g${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: colorVar(i), stopOpacity: layered ? 0.22 : 0.38 }} />
                <stop offset="100%" style={{ stopColor: colorVar(i), stopOpacity: 0 }} />
              </linearGradient>
            ))}
            {draw && series.map((_, k) => (
              <mask key={k} id={`${prefix}-m${k}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={height}>
                {lines[k].map((r, j) => <path key={j} className="ds-plot__reveal" d={monotone(r)} pathLength="24" stroke="white" />)}
              </mask>
            ))}
          </defs>
          <Grid scale={scale} fmt={fmt} box={box} pos={y} />
          <line className="ds-plot__axis ds-plot__baseline" x1={box.left} x2={box.right} y1={base} y2={base} />
          {data.map((r, i) => ((shows(i) && (p == null || Math.abs(i - p) >= shows.k)) || i === p ? (   /* RD2: a label closer than a step to the peak's gives way */
            <text key={i} className={`ds-plot__tick ds-plot__tick--cat${i === p ? " is-peak" : ""}`} x={x(i)} y={box.bottom + 20} textAnchor={anchorAt(i)}>{cut(labelText(r.label), 12)}</text>
          ) : null))}
          {series.map((s, k) => lines[k].map((r, j) => (
            <g key={`${k}-${j}`} className="ds-plot__series" data-series={k}>
              {!line && r.length > 1 && <path className="ds-plot__area" d={`${monotone(r)}L${rounded(r.at(-1)[0])},${rounded(base)}L${rounded(r[0][0])},${rounded(base)}Z`} style={{ fill: `url(#${prefix}-g${k})` }} />}
              {r.length > 1
                ? <path className="ds-plot__line" d={monotone(r)} style={{ stroke: colorVar(k) }} strokeDasharray={dashFor(k)} mask={draw ? `url(#${prefix}-m${k})` : undefined} />
                : <circle className="ds-plot__dot" cx={r[0][0]} cy={r[0][1]} r="4" style={{ fill: colorVar(k) }} />}
            </g>
          )))}
          {p != null && pk != null && data[p][`s${pk}`] != null && (
            <g className="ds-plot__peak" data-label="peak" transform={`translate(${rounded(x(p))} ${rounded(y(data[p][`s${pk}`]))})`}>
              <circle className="ds-plot__halo" r="12" style={{ fill: colorVar(pk) }} />
              <circle className="ds-plot__ring ds-plot__ring--peak" r="6" style={{ stroke: colorVar(pk) }} />
              <circle className="ds-plot__dot" r="3.5" style={{ fill: colorVar(pk) }} />
            </g>
          )}
          {a != null && (
            <g className="ds-plot__focus">
              <line className="ds-plot__guide" x1={x(a)} x2={x(a)} y1={box.top} y2={box.bottom} />
              {series.map((s, k) => (data[a][`s${k}`] == null || (a === p && k === pk) ? null : <circle key={s.name} className="ds-plot__ring" cx={x(a)} cy={y(data[a][`s${k}`])} r="5" style={{ stroke: colorVar(k) }} />))}
            </g>
          )}
          {data.map((_, i) => {
            const l = n === 1 ? box.left : i === 0 ? box.left : (x(i - 1) + x(i)) / 2;
            const r = n === 1 ? box.right : i === n - 1 ? box.right : (x(i) + x(i + 1)) / 2;
            return <rect key={i} className="ds-plot__hit" x={l} y={box.top} width={Math.max(1, r - l)} height={box.bottom - box.top} {...hitProps(i, onActive, onTip)} />;
          })}
        </svg>
      )}
      {allZero && calm && <p className="ds-plot__calm" role="status">{calm}</p>}
      {(() => {
        const at = a ?? p;
        if (!(w > 0 && at != null && data[at])) return null;   // at rest (no pointer, no focus) it sits on the peak
        const words = series.map((s, k) => (data[at][`s${k}`] == null ? null : `${layered ? `${s.name} ` : ""}${withUnit(data[at][`s${k}`], unit)}`)).filter(Boolean).join(" · ");
        return <Tip x={x(at)} y={topAt(at) - 14} w={w} dark title={[labelText(data[at].label), words, data[at].note].filter(Boolean).join(" · ")} lines={[]} below={topAt(at) < 64} />;
      })()}
    </div>
  );
}

// ---------- BarPlot ----------
export function BarPlot({ data, series, unit, active, onActive, onTip = () => {}, tip = false, height, horizontal, stacked, prefix, labelText, withUnit, draw = false, labelAt = null }) {
  const [ref, w] = useWidth();
  const n = data.length, S = series.length;
  const single = S === 1;
  const totals = data.map((r) => series.reduce((t, _, k) => t + Math.max(0, r[`s${k}`] ?? 0), 0));
  const negs = data.map((r) => series.reduce((t, _, k) => t + Math.min(0, r[`s${k}`] ?? 0), 0));
  const vals = data.flatMap((r) => series.map((_, k) => r[`s${k}`])).filter((v) => v != null);
  const hi = stacked ? Math.max(0, ...totals) : Math.max(0, ...vals);
  const lo = stacked ? Math.min(0, ...negs) : Math.min(0, ...vals);
  const scale = niceScale(lo, hi, horizontal ? Math.max(2, Math.min(5, Math.floor((w - 160) / 70))) : 4, unit !== "₹" && unit !== "%" && vals.every((v) => Number.isInteger(v)));
  const fmt = axisFormat(unit, scale.ticks);
  const longest = Math.max(1, ...data.map((r) => labelText(r.label).length));
  const labelWidth = Math.min(w < 480 ? 110 : 150, Math.max(56, longest * CH + 8));
  const fitChars = Math.floor((labelWidth - 8) / CH);
  const endRoom = horizontal && single ? Math.max(40, ...data.map((r) => (withUnit(r.s0, unit === "%" || unit === "₹" ? unit : "").length * CH))) + 8 : 16;
  const box = horizontal
    ? { left: labelWidth, right: Math.max(labelWidth + 20, w - endRoom), top: 6, bottom: height - 24 }
    : { left: valueWidth(fmt, scale.ticks), right: Math.max(0, w - 12), top: 14, bottom: height - 26 };
  const span = horizontal ? box.right - box.left : box.bottom - box.top;
  const pos = (v) => (horizontal ? box.left + ((v - scale.min) / (scale.max - scale.min || 1)) * span : box.bottom - ((v - scale.min) / (scale.max - scale.min || 1)) * span);
  const zero = pos(0);
  const band = ((horizontal ? box.bottom - box.top : box.right - box.left) / Math.max(1, n));
  const groupW = Math.min(band * (horizontal ? 0.74 : 0.78), stacked || single ? 28 : S * 24 + (S - 1) * 3);
  const barW = stacked || single ? groupW : Math.max(2, (groupW - (S - 1) * 3) / S);
  const at = (i) => (horizontal ? box.top : box.left) + band * i + (band - groupW) / 2;
  const shows = horizontal ? () => true : everyNth(n, band, longest);
  const a = active != null && data[active] ? active : null;
  const lastIdx = data.map((r, i) => (series.some((_, k) => r[`s${k}`] != null) ? i : -1)).filter((i) => i >= 0).at(-1);
  const top = totals.indexOf(Math.max(...totals));
  const labelled = single && !horizontal ? (labelAt === "latest" ? lastIdx : top) : null;
  // each bar: [series, path, data end x/y]
  const bars = data.map((r, i) => {
    const out = [];
    let up = 0, down = 0;
    const lastPos = stacked ? series.map((_, k) => k).filter((k) => (r[`s${k}`] ?? 0) > 0).at(-1) : null;
    const lastNeg = stacked ? series.map((_, k) => k).filter((k) => (r[`s${k}`] ?? 0) < 0).at(-1) : null;
    series.forEach((_, k) => {
      const v = r[`s${k}`];
      if (v == null || v === 0) return;
      const off = stacked ? 0 : k * (barW + 3);
      const from = stacked ? (v > 0 ? up : down) : 0, to = from + v;
      if (stacked) { if (v > 0) up = to; else down = to; }
      const p0 = pos(from), p1 = pos(to);
      const end = !stacked || k === (v > 0 ? lastPos : lastNeg);
      const gap = stacked && from !== 0 ? 2 : 0;   // the 2px surface gap between stacked parts
      let d;
      if (horizontal) {
        const x0 = Math.min(p0, p1) + (v > 0 ? gap : 0), x1 = Math.max(p0, p1) - (v < 0 ? gap : 0);
        d = end ? barPath(x0, at(i) + off, x1 - x0, barW, v > 0 ? "right" : "left") : rectPath(x0, at(i) + off, x1 - x0, barW);
      } else {
        const y0 = Math.min(p0, p1) + (v < 0 ? gap : 0), y1 = Math.max(p0, p1) - (v > 0 ? gap : 0);
        d = end ? barPath(at(i) + off, y0, barW, y1 - y0, v > 0 ? "up" : "down") : rectPath(at(i) + off, y0, barW, y1 - y0);
      }
      out.push({ k, d, v });
    });
    return out;
  });
  const tipAt = (i) => (horizontal
    ? { x: Math.min(pos(stacked ? totals[i] : Math.max(0, ...series.map((_, k) => data[i][`s${k}`] ?? 0))), box.right), y: at(i) - 6 }
    : { x: at(i) + groupW / 2, y: pos(stacked ? totals[i] : Math.max(0, ...series.map((_, k) => data[i][`s${k}`] ?? 0))) - 10 });
  const origin = horizontal ? `${rounded(zero)}px 0px` : `0px ${rounded(zero)}px`;
  return (
    <div className={`ds-plot ds-plot--bar${horizontal ? " ds-plot--horizontal" : ""}${draw ? " is-drawing" : ""}`} ref={ref} style={{ height }} onPointerLeave={() => onTip(false)}>
      {w > 0 && (
        <svg className="ds-plot__svg" width={w} height={height} viewBox={`0 0 ${w} ${height}`} aria-hidden="true" focusable="false">
          <PatternDefs prefix={prefix} count={S} />
          <Grid scale={scale} fmt={fmt} horizontal={horizontal} box={box} pos={pos} />
          {horizontal
            ? <line className="ds-plot__axis" x1={zero} x2={zero} y1={box.top} y2={box.bottom} />
            : <line className="ds-plot__axis" x1={box.left} x2={box.right} y1={zero} y2={zero} />}
          {data.map((r, i) => (shows(i) ? (horizontal
            ? <text key={i} className="ds-plot__tick ds-plot__tick--cat" x={box.left - 8} y={at(i) + groupW / 2} textAnchor="end" dominantBaseline="central">{cut(labelText(r.label), fitChars)}</text>
            : <text key={i} className="ds-plot__tick ds-plot__tick--cat" x={at(i) + groupW / 2} y={box.bottom + 18} textAnchor="middle">{cut(labelText(r.label), Math.max(3, Math.floor(Math.max(band, 40) / CH)))}</text>
          ) : null))}
          {bars.map((parts, i) => (
            <g key={i} className={`ds-plot__col${a != null && a !== i ? " is-dim" : ""}`} data-index={i}
              style={draw ? { transformOrigin: origin, animationDelay: `${n > 1 ? Math.round((i / (n - 1)) * 160) : 0}ms` } : undefined}>
              {parts.map((p) => <path key={p.k} className="ds-plot__bar" data-series={p.k} d={p.d} fill={`url(#${prefix}-p${p.k})`} />)}
            </g>
          ))}
          {horizontal && single && data.map((r, i) => (r.s0 == null ? null : (
            <text key={i} className="ds-plot__direct" x={Math.max(zero, pos(r.s0)) + 6} y={at(i) + groupW / 2} dominantBaseline="central">{withUnit(r.s0, unit === "%" || unit === "₹" ? unit : "")}</text>
          )))}
          {labelled != null && labelled >= 0 && data[labelled]?.s0 != null && (
            <text className="ds-plot__direct" data-label="top" x={at(labelled) + groupW / 2} y={pos(Math.max(0, data[labelled].s0)) - 6} textAnchor="middle">{withUnit(data[labelled].s0, unit, true)}</text>
          )}
          {data.map((_, i) => (horizontal
            ? <rect key={i} className="ds-plot__hit" x={0} y={box.top + band * i} width={w} height={band} {...hitProps(i, onActive, onTip)} />
            : <rect key={i} className="ds-plot__hit" x={box.left + band * i} y={box.top} width={band} height={box.bottom - box.top} {...hitProps(i, onActive, onTip)} />))}
        </svg>
      )}
      {w > 0 && tip && a != null && (() => {
        const p = tipAt(a);
        const lines = series.map((s, k) => ({ swatch: S > 1 ? k : null, name: S > 1 ? s.name : "", value: withUnit(data[a][`s${k}`], unit) }));
        if (stacked && S > 1) lines.push({ swatch: null, name: "Total", value: withUnit(totals[a] + negs[a], unit) });
        return <Tip x={p.x} y={p.y} w={w} title={labelText(data[a].label)} lines={lines} below={!horizontal && p.y < 80} />;
      })()}
    </div>
  );
}

// ---------- DonutListPlot (Round C, block 3: parts of a whole, design B) ----------
// A ring (r 40, stroke 13, gaps of 2 between slices; one slice is a whole ring) with the TOTAL and its caption in the middle (money: the
// number in lakh or crore, the word in the caption), and a list beside it (under it when there is no room): a dot, the name, the value and
// the share, biggest first. The frame hands at most 7 parts: 6 in the validated colours and a 7th (one more part, or "Others", the rest
// added up, whose names show under its row while it is picked) in a quiet grey. Hover, a tap or the keys on a slice OR a row pick both:
// the others dim (opacity), the middle shows the picked part, and a dark tooltip says "Engineering · 10 people · 32%". It draws in once
// (the ring sweeps, rt2-draw in a mask; the total counts up); never under reduced motion. Built from `data` only, the rows given.
const C40 = 2 * Math.PI * 40;
const slotColor = (i) => (i < 6 ? colorVar(i) : "var(--ds-text-3)");
// the middle's number and its scale word: ₹12.4 + "lakh", ₹1.2 + "crore"; a count as it is
function centreWords(v, unit, withUnit) {
  const n = Math.round(Number(v) || 0);
  if (unit === "₹" && Math.abs(n) >= 1e7) return [`₹${grouped(n / 1e7, 1)}`, "crore"];
  if (unit === "₹" && Math.abs(n) >= 1e5) return [`₹${grouped(n / 1e5, 1)}`, "lakh"];
  return [withUnit(n, unit === "₹" ? "₹" : ""), ""];
}
export const wholeShare = (p) => (p > 0 && p < 1 ? "<1%" : `${Math.round(p)}%`);
export function DonutListPlot({ data, total, unit, active, onActive, onTip = () => {}, tip = false, prefix, withUnit, draw = false, caption = "" }) {
  const shown = useCountUp(total, draw);
  const a = active != null && data[active] ? active : null;
  const one = data.length === 1;
  const gap = one ? 0 : 2;
  let at = 0;
  const parts = data.map((d) => {
    const len = total ? (d.value / total) * C40 : 0;
    const p = { ...d, start: at, len, mid: at + len / 2, pct: total ? (d.value / total) * 100 : 0 };
    at += len;
    return p;
  });
  const words = (p) => `${p.labelWords} · ${withUnit(p.value, unit)} · ${wholeShare(p.pct)}`;
  const tipAt = a != null ? (() => { const ang = (parts[a].mid / C40) * 2 * Math.PI - Math.PI / 2; return [50 + 47 * Math.cos(ang), 50 + 47 * Math.sin(ang)]; })() : null;
  const centre = a != null ? parts[a] : null;
  const [big, scale] = centreWords(centre ? centre.value : draw ? shown : total, unit, withUnit);
  return (
    <div className={`ds-plot ds-plot--donutlist${draw ? " is-drawing" : ""}`} data-total={total} onPointerLeave={(e) => { if (e.pointerType === "mouse") { onActive(null); onTip(false); } }}>
      <div className="ds-donut__ring">
        <svg className="ds-donut__svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
          {draw && (
            <defs>
              <mask id={`${prefix}-sweep`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
                <circle className="ds-plot__reveal ds-plot__reveal--ring" stroke="white" fill="none" cx="50" cy="50" r="40" strokeWidth="20" pathLength="24" transform="rotate(-90 50 50)" />
              </mask>
            </defs>
          )}
          <circle className="ds-donut__track" cx="50" cy="50" r="40" />
          <g mask={draw ? `url(#${prefix}-sweep)` : undefined} transform="rotate(-90 50 50)">
            {parts.map((p, i) => (
              <circle key={p.label} className={`ds-donut__slice${a != null && a !== i ? " is-dim" : ""}${a === i ? " is-active" : ""}`} data-index={i} data-value={p.value}
                cx="50" cy="50" r="40" fill="none" style={{ stroke: slotColor(i) }}
                strokeDasharray={one ? undefined : `${Math.max(0.01, p.len - gap)} ${C40}`} strokeDashoffset={one ? undefined : -(p.start + gap / 2)}
                {...hitProps(i, onActive, onTip)} />
            ))}
          </g>
        </svg>
        <div className="ds-donut__centre" aria-hidden="true" data-centre={centre ? centre.value : total}>
          <strong>{big}</strong>
          <span>{centre ? centre.labelWords : [scale, caption].filter(Boolean).join(" · ")}</span>
        </div>
        {tip && centre && (
          <div className="ds-plot__tip ds-plot__tip--dark ds-donut__tip" style={{ left: `${tipAt[0]}%`, top: `${tipAt[1]}%` }} aria-hidden="true" data-tip="">
            <strong className="ds-plot__tip-title">{words(centre)}</strong>
          </div>
        )}
      </div>
      <ul className="ds-donut__list" aria-hidden="true">
        {parts.map((p, i) => (
          <li key={p.label} className={`ds-donut__row${a != null && a !== i ? " is-dim" : ""}${a === i ? " is-active" : ""}`} data-index={i} {...hitProps(i, onActive, onTip)}>
            <i className="ds-donut__dot" style={{ background: slotColor(i) }} />
            <span className="ds-donut__name">{p.labelWords}</span>
            <b className="ds-donut__value">{withUnit(p.value, unit === "₹" ? "₹" : "")}</b>
            <span className="ds-donut__share">{wholeShare(p.pct)}</span>
            {p.members && a === i && <span className="ds-donut__members">{p.members.join(", ")}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}