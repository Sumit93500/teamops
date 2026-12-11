// RS1 (2026-12-11): the attendance tables' overtime by region (data/overtime.js) and the day's flags, as DOM parts for the pages'
// Nodes tables (My attendance, Team attendance). Design-system pills and tokens only (design/rs1.css).
//   otRegionCell(ot, { regular })   the Overtime cell: "45m ×2" (the rate of the day's kind), "30m approved" under it when part of it was
//                                   approved, and with regular the regular time ("Regular 9h"); "–" when there is none
//   flagChips(flags)                small colour-coded pills, one per flag (Forgot to check out, Less than 11 h rest, ...), or null
//   nightDate(text, ot)             "10 Dec (night)" for a night shift's day (one row: the date it started)
//   otCsv(ot)                       the export's trailing columns: [regular, overtime, rate, approved, flags]
import "../design/rs1.css";
import { el } from "../../../assets/js/ui/leave-view.js";

const KIND = { weekday: "a working day", weeklyOff: "a weekly off", holiday: "a holiday" };
export const rateText = (rate) => `×${Number(rate)}`;
export function hm(minutes) {
  if (!minutes) return "0m";
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return [h ? `${h}h` : "", m ? `${m}m` : ""].filter(Boolean).join(" ");
}
export function otRegionCell(ot, { regular = false } = {}) {
  const td = el("td", "table__num ot-cell");
  if (!ot) { td.textContent = "–"; return td; }
  const main = el("span", "ot-cell__main");
  if (ot.overtimeMin) {
    main.append(el("span", "ot-cell__min", hm(ot.overtimeMin)), el("span", `ot-cell__rate ot-cell__rate--${ot.kind}`, rateText(ot.rate)));
    td.title = `${hm(ot.overtimeMin)} of overtime on ${KIND[ot.kind]}, at ${ot.rate} times (${ot.packName} rules)${ot.approvedMin ? `; ${hm(ot.approvedMin)} approved` : "; none approved yet"}`;
  } else main.textContent = "–";
  td.append(main);
  if (ot.overtimeMin && ot.approvedMin) td.append(el("span", "ot-cell__sub ot-cell__sub--ok", `${hm(ot.approvedMin)} approved`));
  if (regular && ot.workedMin) td.append(el("span", "ot-cell__sub", `Regular ${hm(ot.regularMin)}`));
  return td;
}
export function flagChips(flags) {
  if (!flags?.length) return null;
  const wrap = el("span", "ot-flags");
  for (const f of flags) {
    const pill = el("span", `ds-pill ds-pill--${f.tone} ot-flag`, f.label);
    pill.dataset.flag = f.key;
    wrap.append(pill);
  }
  return wrap;
}
export const nightDate = (text, ot) => (ot?.night ? `${text} (night)` : text);
export const OT_CSV_HEADERS = ["Regular hours", "Overtime (region rules)", "Overtime rate", "Overtime approved", "Overtime flags"];
export const otCsv = (ot) => (ot ? [ot.workedMin ? (ot.regularMin / 60).toFixed(2) : "", ot.overtimeMin ? (ot.overtimeMin / 60).toFixed(2) : "", ot.overtimeMin ? String(ot.rate) : "", ot.approvedMin ? (ot.approvedMin / 60).toFixed(2) : "", ot.flags.map((f) => f.label).join("; ")] : ["", "", "", "", ""]);