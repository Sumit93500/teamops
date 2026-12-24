// CH2: the chart layer's words for numbers, shared by the frame (Charts.jsx) and the drawings (plots.jsx). No imports, so the
// drawing chunk stays free of the app's modules.
//   money    full Indian grouping in tooltips, readouts and tables: ₹1,23,456 (whole rupees)
//   axis     compact Indian on a money axis: ₹0, ₹50,000, ₹1.2 L, ₹3.4 Cr (one style per axis, picked by its top tick)
//   percent  one decimal in tooltips, readouts and tables: 12.5%; round ticks on the axis: 25%
//   dates    short: "28 Sep", months "Sep 2026" (labelText in Charts.jsx)
const group = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const one = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const upTo2 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const upTo1 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

const sign = (v) => (v < 0 ? "-" : "");
export const inr = (v) => `${sign(v)}₹${group.format(Math.abs(Math.round(Number(v) || 0)))}`;
export const percent1 = (v) => `${one.format(Number(v) || 0)}%`;

// ₹1.2 L / ₹3.4 Cr for one value (a direct label, a KPI tile): lakhs from 1,00,000, crores from 1,00,00,000; full below a lakh
export function inrCompact(v) {
  const n = Number(v) || 0, a = Math.abs(n);
  if (a >= 1e7) return `${sign(n)}₹${upTo1.format(a / 1e7)} Cr`;
  if (a >= 1e5) return `${sign(n)}₹${upTo1.format(a / 1e5)} L`;
  return inr(n);
}

// An axis's tick words: the style is the top tick's (L or Cr from a lakh, else full grouping), so one axis never mixes styles.
export function axisFormat(unit, ticks) {
  const top = Math.max(0, ...ticks.map((t) => Math.abs(t)));
  if (unit === "₹") {
    if (top >= 1e7) return (v) => (v === 0 ? "₹0" : `${sign(v)}₹${upTo2.format(Math.abs(v) / 1e7)} Cr`);
    if (top >= 1e5) return (v) => (v === 0 ? "₹0" : `${sign(v)}₹${upTo2.format(Math.abs(v) / 1e5)} L`);
    return (v) => inr(v);
  }
  if (unit === "%") return (v) => `${upTo1.format(v)}%`;
  if (top >= 1e7) return (v) => (v === 0 ? "0" : `${sign(v)}${upTo2.format(Math.abs(v) / 1e7)} Cr`);
  if (top >= 1e5) return (v) => (v === 0 ? "0" : `${sign(v)}${upTo2.format(Math.abs(v) / 1e5)} L`);
  return (v) => group.format(v);
}

// Round ticks from 0 (or below, for negative values) past the largest value; integer = counts (no 2.5 steps of people)
export function niceScale(lo, hi, count = 5, integer = false) {
  let a = Math.min(0, lo), b = Math.max(0, hi);
  if (a === b) b = a + (integer ? 4 : 1);
  const raw = (b - a) / count;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  let step = (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  if (integer && step % 1) step = Math.ceil(step) === 3 ? 5 : Math.ceil(step);
  const min = Math.floor(a / step + 1e-9) * step, max = Math.ceil(b / step - 1e-9) * step;
  const ticks = [];
  for (let v = min; v <= max + step / 2; v += step) ticks.push(Math.round(v * 1e6) / 1e6);
  return { min, max, ticks };
}

// "Nothing moves": the person's Reduce motion, the harness's data-motion="off", or the system setting
export const motionOff = () => typeof window === "undefined" || ["reduce", "off"].includes(document.documentElement.dataset.motion ?? "")
  || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);