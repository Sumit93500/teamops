// CH2: the heat grids' data (components/charts/HeatGrid.jsx), month by day, read through the stores' own functions.
//   myAttendanceHeat(userId, today, n)  the person's own days under the shift rules (shift-days.js), one kind per day
//   leaveHeat(today, n)                 how many people are on approved leave each day (a count, no names)
// -> [{ key: "2026-09", days: [{ date, kind?, value?, words }] }], oldest month first; days after today are left out.
import { shiftMonthFor } from "../../../assets/js/data/shift-days.js";
import { allRequests } from "../../../assets/js/data/leave-store.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";

const pad = (n) => String(n).padStart(2, "0");
const daysIn = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
export function lastMonths(today, n = 6) {
  let y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7));
  const out = [];
  for (let i = 0; i < n; i++) { out.unshift(`${y}-${pad(m)}`); m -= 1; if (!m) { m = 12; y -= 1; } }
  return out;
}

export const ATTENDANCE_KINDS = [
  { key: "present", label: "Present" }, { key: "late", label: "Late" }, { key: "half", label: "Half day or short leave" },
  { key: "leave", label: "On leave" }, { key: "absent", label: "Absent" }, { key: "off", label: "Day off" },
];
const KIND = { present: "present", "on-site": "present", late: "late", "half-day": "half", "short-leave": "half", absent: "absent", "on-leave": "leave", holiday: "off", weekend: "off", "weekly-off": "off" };
const WORD = Object.fromEntries(ATTENDANCE_KINDS.map((k) => [k.key, k.label]));

export function myAttendanceHeat(userId, today, n = 6) {
  return lastMonths(today, n).map((key) => {
    const [y, m] = key.split("-").map(Number);
    const month = shiftMonthFor(userId, y, m);
    const days = (month?.days ?? []).filter((d) => d.date <= today).map((d) => {
      const kind = KIND[d.status] ?? "none";
      const extra = d.checkIn && (kind === "present" || kind === "late" || kind === "half") ? `, in at ${d.checkIn}` : "";
      return { date: d.date, kind, words: `${formatDay(d.date, true)}: ${kind === "none" ? (d.status === "not-yet" ? "Not checked in yet" : "No record") : WORD[kind]}${extra}` };
    });
    return { key, days };
  });
}

export function leaveHeat(today, n = 6) {
  const approved = allRequests().filter((r) => r.status === "approved" && r.from && r.to);
  return lastMonths(today, n).map((key) => {
    const [y, m] = key.split("-").map(Number);
    const days = [];
    for (let d = 1; d <= daysIn(y, m); d++) {
      const date = `${key}-${pad(d)}`;
      if (date > today) break;
      const value = approved.filter((r) => r.from <= date && date <= r.to).length;
      days.push({ date, value, words: `${formatDay(date, true)}: ${value === 0 ? "nobody" : value === 1 ? "1 person" : `${value} people`} on leave` });
    }
    return { key, days };
  });
}