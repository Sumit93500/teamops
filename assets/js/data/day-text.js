// data/day-text.js (QA-FIX 37, 2026-12-29): dates in the words people read, as the pages write them ("29 Dec 2026"; ui/leave-view.js
// formatDay with the year). For messages written in the data layer (a refused request, a warning), which can't import ui/leave-view.js
// (it reads leave-store.js: a load-time cycle). No imports, so any data module may use it. A value that isn't a YYYY-MM-DD day comes
// back as it was.
//   dayText("2026-12-29") -> "29 Dec 2026"   daysText([...]) -> "1 Dec 2026, 2 Dec 2026 and 3 Dec 2026"
//   rangeText(from, to) -> "1 Dec 2026 to 3 Dec 2026" (one day once)   monthText("2026-12") -> "December 2026"
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
// QA-FIX 45: the local calendar day of a stored moment ("2026-12-28T20:00:00.000Z" is 29 Dec in the office), never its first ten
// characters (that is the UTC day). A YYYY-MM-DD day comes back as it is; anything else (a month, words) gives "".
const pad = (n) => String(n).padStart(2, "0");
export function localDayOf(stamp) {
  const s = String(stamp ?? "");
  if (DAY.test(s)) return s;
  const d = new Date(s);
  return /^\d{4}-\d{2}-\d{2}T/.test(s) && !Number.isNaN(d.getTime()) ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : "";
}

export function dayText(iso) {
  const m = DAY.exec(localDayOf(iso));
  if (!m || !MON[Number(m[2]) - 1]) return String(iso ?? "");
  return `${Number(m[3])} ${MON[Number(m[2]) - 1]} ${m[1]}`;
}
export const daysText = (list) => { const w = list.map(dayText); return w.length > 1 ? `${w.slice(0, -1).join(", ")} and ${w.at(-1)}` : (w[0] ?? ""); };
export const rangeText = (from, to) => (!to || from === to ? dayText(from) : `${dayText(from)} to ${dayText(to)}`);
export function monthText(ym) {
  const m = /^(\d{4})-(\d{2})/.exec(String(ym ?? ""));
  return m && MONTH[Number(m[2]) - 1] ? `${MONTH[Number(m[2]) - 1]} ${m[1]}` : String(ym ?? "");
}