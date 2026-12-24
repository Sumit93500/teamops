// CH2: the drawings behind Charts.jsx, hand-built SVG (no chart library), loaded on first use in their own chunk. They only draw:
// the frame owns the readout, the legend, the table and the tooltip's on/off. The active point comes in as `active` (an index) and
// goes out through onActive (pointer over, tap or click); onTip(true) asks the frame to show the tooltip.
//   - a light grid, a clean baseline, round ticks (format.js: ₹1.2 L / ₹3.4 Cr on a money axis), 4px rounded data ends, square at
//     the baseline; a 2px surface gap between stacked parts; soft area gradients; one direct label (the latest or highest point)
//   - the tooltip is built from `data`, the rows the frame shows (a date range's rows only), so it never says what the table doesn't
//   - draw-in (draw = true, the frame's first view): columns grow from the baseline, lines draw (rt2-draw in a mask), the donut
//     sweeps (rt2-draw in a mask) and its total counts up; transforms, opacity and rt2-draw only; motion.css's rules stop it all
//     under reduced motion and pause it while the tab is hidden
// Colours are the theme's tokens (--ds-chart-N: series 1 the accent, then the validated fixed order); each series also has a
// pattern (fills) or a dash (lines). This chunk imports nothing of the app's but patterns.jsx and format.js (no imports of their own).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { PatternDefs, colorVar, dashFor } from "./patterns.jsx";
import { axisFormat, niceScale, motionOff } from "./format.js";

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
function Tip({ x, y, w, title, lines, below = false }) {
  const left = Math.min(Math.max(x, 84), Math.max(84, w - 84));
  return (
    <div className={`ds-plot__tip${below ? " ds-plot__tip--below" : ""}`} style={{ left, top: y }} aria-hidden="true" data-tip="">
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
  return (i) => i === 0 || i === n - 1 || (i % k === 0 && n - 1 - i >= k);   // the last label (drawn to its left) keeps a whole step clear
}

const hitProps = (i, onActive, onTip) => ({
  onPointerEnter: () => { onActive(i); onTip(true); },
  onPointerMove: () => { onActive(i); onTip(true); },
  onPointerDown: () => { onActive(i); onTip(true); },
});

// ---------- AreaPlot (line = true: the line alone, no fill) ----------
export function AreaPlot({ data, series, unit, active, onActive, onTip = () => {}, tip = false, height, prefix, labelText, withUnit, draw = false, line = false }) {
  const [ref, w] = useWidth();
  const n = data.length;
  const vals = data.flatMap((r) => series.map((_, k) => r[`s${k}`])).filter((v) => v != null);
  const scale = niceScale(Math.min(0, ...vals), Math.max(0, ...vals), 4);
  const fmt = axisFormat(unit, scale.ticks);
  const box = { left: valueWidth(fmt, scale.ticks), right: Math.max(0, w - 16), top: 12, bottom: height - 26 };
  const y = (v) => box.bottom - ((v - scale.min) / (scale.max - scale.min || 1)) * (box.bottom - box.top);
  const x = (i) => (n === 1 ? (box.left + box.right) / 2 : box.left + (i / (n - 1)) * (box.right - box.left));
  const base = y(Math.max(0, scale.min));
  const longest = Math.max(1, ...data.map((r) => labelText(r.label).length));
  const shows = everyNth(n, n > 1 ? (box.right - box.left) / (n - 1) : 999, longest);
  const lines = series.map((_, k) => {
    // a gap in the values breaks the line into runs
    const runs = [];
    let run = [];
    data.forEach((r, i) => { const v = r[`s${k}`]; if (v == null) { if (run.length) runs.push(run); run = []; } else run.push([x(i), y(v), i]); });
    if (run.length) runs.push(run);
    return runs;
  });
  const a = active != null && data[active] ? active : null;
  const lastIdx = data.map((r, i) => (r.s0 != null ? i : -1)).filter((i) => i >= 0).at(-1);
  const topAt = (i) => Math.min(...series.map((_, k) => (data[i][`s${k}`] == null ? box.bottom : y(data[i][`s${k}`]))));
  return (
    <div className={`ds-plot ds-plot--area${draw ? " is-drawing" : ""}`} ref={ref} style={{ height }} onPointerLeave={() => onTip(false)}>
      {w > 0 && (
        <svg className="ds-plot__svg" width={w} height={height} viewBox={`0 0 ${w} ${height}`} aria-hidden="true" focusable="false">
          <defs>
            {series.map((_, i) => (
              <linearGradient key={i} id={`${prefix}-g${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style={{ stopColor: colorVar(i), stopOpacity: series.length > 1 ? 0.1 : 0.2 }} />
                <stop offset="100%" style={{ stopColor: colorVar(i), stopOpacity: 0.02 }} />
              </linearGradient>
            ))}
            {draw && series.map((_, k) => (
              <mask key={k} id={`${prefix}-m${k}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={height}>
                {lines[k].map((r, j) => <path key={j} className="ds-plot__reveal" d={monotone(r)} pathLength="24" stroke="#fff" />)}
              </mask>
            ))}
          </defs>
          <Grid scale={scale} fmt={fmt} box={box} pos={y} />
          <line className="ds-plot__axis" x1={box.left} x2={box.right} y1={base} y2={base} />
          {data.map((r, i) => (shows(i) ? (
            <text key={i} className="ds-plot__tick ds-plot__tick--cat" x={x(i)} y={box.bottom + 18} textAnchor={n > 1 && i === 0 ? "start" : n > 1 && i === n - 1 ? "end" : "middle"}>{cut(labelText(r.label), 12)}</text>
          ) : null))}
          {series.map((s, k) => lines[k].map((r, j) => (
            <g key={`${k}-${j}`} className="ds-plot__series" data-series={k}>
              {!line && r.length > 1 && <path className="ds-plot__area" d={`${monotone(r)}L${rounded(r.at(-1)[0])},${rounded(base)}L${rounded(r[0][0])},${rounded(base)}Z`} style={{ fill: `url(#${prefix}-g${k})` }} />}
              {r.length > 1
                ? <path className="ds-plot__line" d={monotone(r)} style={{ stroke: colorVar(k) }} strokeDasharray={dashFor(k)} mask={draw ? `url(#${prefix}-m${k})` : undefined} />
                : <circle className="ds-plot__dot" cx={r[0][0]} cy={r[0][1]} r="4" style={{ fill: colorVar(k) }} />}
            </g>
          )))}
          {series.length === 1 && lastIdx != null && n > 1 && (
            <g className="ds-plot__label" data-label="end">
              <circle className="ds-plot__dot" cx={x(lastIdx)} cy={y(data[lastIdx].s0)} r="4" style={{ fill: colorVar(0) }} />
              <text className="ds-plot__direct" x={x(lastIdx) - 8} y={y(data[lastIdx].s0) - 10} textAnchor="end">{withUnit(data[lastIdx].s0, unit)}</text>
            </g>
          )}
          {a != null && (
            <g className="ds-plot__focus">
              <line className="ds-plot__guide" x1={x(a)} x2={x(a)} y1={box.top} y2={box.bottom} />
              {series.map((s, k) => (data[a][`s${k}`] == null ? null : <circle key={s.name} className="ds-plot__ring" cx={x(a)} cy={y(data[a][`s${k}`])} r="5" style={{ stroke: colorVar(k) }} />))}
            </g>
          )}
          {data.map((_, i) => {
            const l = n === 1 ? box.left : i === 0 ? box.left : (x(i - 1) + x(i)) / 2;
            const r = n === 1 ? box.right : i === n - 1 ? box.right : (x(i) + x(i + 1)) / 2;
            return <rect key={i} className="ds-plot__hit" x={l} y={box.top} width={Math.max(1, r - l)} height={box.bottom - box.top} {...hitProps(i, onActive, onTip)} />;
          })}
        </svg>
      )}
      {w > 0 && tip && a != null && (
        <Tip x={x(a)} y={topAt(a) - 10} w={w} title={labelText(data[a].label)} below={topAt(a) < 70}
          lines={series.map((s, k) => ({ swatch: series.length > 1 ? k : null, name: series.length > 1 ? s.name : "", value: withUnit(data[a][`s${k}`], unit) }))} />
      )}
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

// ---------- DonutPlot ----------
const RAD = Math.PI / 180;
const arcPoint = (cx, cy, r, deg) => [cx + r * Math.cos((deg - 90) * RAD), cy + r * Math.sin((deg - 90) * RAD)];
function slicePath(cx, cy, r0, r1, a0, a1) {
  const large = a1 - a0 > 180 ? 1 : 0;
  const [x0, y0] = arcPoint(cx, cy, r1, a0), [x1, y1] = arcPoint(cx, cy, r1, a1);
  const [x2, y2] = arcPoint(cx, cy, r0, a1), [x3, y3] = arcPoint(cx, cy, r0, a0);
  return `M${rounded(x0)},${rounded(y0)}A${r1},${r1} 0 ${large} 1 ${rounded(x1)},${rounded(y1)}L${rounded(x2)},${rounded(y2)}A${r0},${r0} 0 ${large} 0 ${rounded(x3)},${rounded(y3)}Z`;
}
export function DonutPlot({ data, total, unit, active, onActive, onTip = () => {}, tip = false, height, prefix, withUnit, draw = false, share = (v) => `${v}%` }) {
  const [ref, w] = useWidth();
  const shown = useCountUp(total, draw);
  const cx = w / 2, cy = height / 2;
  const r1 = Math.max(20, Math.min(w / 2 - 56, height / 2 - 24)), r0 = r1 * 0.66;
  let at = 0;
  const parts = data.map((d) => {
    const sweep = total ? (d.value / total) * 360 : 0;
    const p = { ...d, a0: at, a1: at + sweep, mid: at + sweep / 2, pct: total ? (d.value / total) * 100 : 0 };
    at += sweep;
    return p;
  });
  const pad = parts.length > 1 ? 0.8 : 0;
  const a = active != null && parts[active] ? active : null;
  const tipPos = a != null ? arcPoint(cx, cy, r1 + 6, parts[a].mid) : null;
  return (
    <div className={`ds-chart__donut ds-plot ds-plot--donut${draw ? " is-drawing" : ""}`} ref={ref} style={{ height }} onPointerLeave={() => onTip(false)}>
      {w > 0 && (
        <svg className="ds-plot__svg" width={w} height={height} viewBox={`0 0 ${w} ${height}`} aria-hidden="true" focusable="false">
          <PatternDefs prefix={prefix} count={data.length} />
          {draw && (
            <defs>
              <mask id={`${prefix}-sweep`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={height}>
                <circle className="ds-plot__reveal ds-plot__reveal--ring" stroke="#fff" fill="none" cx={cx} cy={cy} r={(r0 + r1) / 2} strokeWidth={r1 - r0 + 12} pathLength="24" transform={`rotate(-90 ${cx} ${cy})`} />
              </mask>
            </defs>
          )}
          <g mask={draw ? `url(#${prefix}-sweep)` : undefined}>
            {parts.map((p, i) => (parts.length === 1
              ? <path key={p.label} className={`ds-plot__slice${a === i ? " is-active" : ""}`} data-index={i} fillRule="evenodd" fill={`url(#${prefix}-p${i})`}
                  d={`M${cx - r1},${cy}a${r1},${r1} 0 1 0 ${2 * r1},0a${r1},${r1} 0 1 0 ${-2 * r1},0ZM${cx - r0},${cy}a${r0},${r0} 0 1 0 ${2 * r0},0a${r0},${r0} 0 1 0 ${-2 * r0},0Z`}
                  {...hitProps(i, onActive, onTip)} />
              : <path key={p.label} className={`ds-plot__slice${a === i ? " is-active" : ""}`} data-index={i} fill={`url(#${prefix}-p${i})`} d={slicePath(cx, cy, r0, r1, p.a0 + pad, Math.max(p.a0 + pad + 0.1, p.a1 - pad))}
                  {...hitProps(i, onActive, onTip)} />))}
          </g>
          {parts.map((p) => {
            if (p.pct < 3) return null;   // parts under 3% are named in the legend and table only
            const [x, y] = arcPoint(cx, cy, r1 + 14, p.mid);
            return <text key={p.label} className="ds-plot__direct ds-plot__share" x={x} y={y} textAnchor={x > cx + 1 ? "start" : x < cx - 1 ? "end" : "middle"} dominantBaseline="central">{share(p.pct)}</text>;
          })}
        </svg>
      )}
      <div className="ds-chart__center" aria-hidden="true"><strong>{withUnit(draw ? Math.round(shown) : total, unit === "₹" ? "₹" : "")}</strong>{unit && unit !== "₹" && unit !== "%" && <span>{unit}</span>}</div>
      {w > 0 && tip && a != null && (
        <Tip x={tipPos[0]} y={tipPos[1]} w={w} title={parts[a].labelWords ?? String(parts[a].label)} below={tipPos[1] < cy}
          lines={[{ swatch: null, name: "", value: `${withUnit(parts[a].value, unit)} (${share(parts[a].pct)})` }]} />
      )}
    </div>
  );
}