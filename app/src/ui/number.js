// POLISH-2 (H6): the ONE place that writes a number for people, the Indian way: 9,62,717, ₹9,62,717, ₹9.6 L, ₹3.4 Cr. Every page, table, export and
// chart takes its words from here (charts/format.js adds the axis styles). No imports. The payroll pages keep assets/js/ui/money.js, which writes the
// same amounts. polish1.mjs P6 reads the app's source: no other file may format a number by hand.
const style = new Map();
const nf = (min, max) => { const k = `${min}|${max}`; if (!style.has(k)) style.set(k, new Intl.NumberFormat("en-IN", { minimumFractionDigits: min, maximumFractionDigits: max })); return style.get(k); };
const sign = (n) => (n < 0 ? "-" : "");

/** 9,62,717; up to three decimals as they come (max sets another limit, min always shows that many) */
export const grouped = (n, max = 3, min = 0) => nf(min, max).format(Number(n));
/** ₹9,62,717, any decimals as they come */
export const rupees = (n) => `₹${grouped(n)}`;
/** ₹9,62,717 or ₹9,62,717.50: paise only when there are some; minus before the sign */
export const rupeesExact = (n) => `${sign(n)}₹${grouped(Math.abs(n), 2, Number.isInteger(Number(n)) ? 0 : 2)}`;
/** ₹9,62,717.00 from paise: always two decimals */
export const rupeesFromPaise = (paise) => `₹${grouped(paise / 100, 2, 2)}`;
/** ₹9,62,717, whole rupees */
export const rupeesWhole = (v) => `${sign(v)}₹${grouped(Math.abs(Math.round(Number(v) || 0)), 0)}`;
/** ₹1.2 L from a lakh, ₹3.4 Cr from a crore, in full below a lakh */
export function rupeesShort(v) {
  const n = Number(v) || 0, a = Math.abs(n);
  if (a >= 1e7) return `${sign(n)}₹${grouped(a / 1e7, 1)} Cr`;
  if (a >= 1e5) return `${sign(n)}₹${grouped(a / 1e5, 1)} L`;
  return rupeesWhole(n);
}