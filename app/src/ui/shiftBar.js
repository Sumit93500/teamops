// ui/shiftBar.js (Round C, block 1, 2026-12-24): where the banner's shift bar draws its parts, as fractions of the shift (0 at its start,
// 1 at its end). Pure, with no imports, so a harness can check it in node; ui/heroBanner.jsx ShiftBar() draws it.
//   start, end    the labels at the ends ("9:30", "18:30"; a night shift "22:00", "7:00")
//   late          [0, check-in] when the check-in came after the shift's start (the striped part), else null
//   seg           [check-in, now] while checked in, [check-in, check-out] after the check-out; null before a check-in
//   cin           the check-in's tick; null before a check-in
//   now           the NOW dot at the office time; null after the check-out
// A time belongs to the shift's day as hoursOf() counts it: a night shift runs past midnight; a time in the gap between the end and the next
// start counts as after the end when it is nearer the end, and as before the start when it is nearer the start. Everything is held to 0..1.
const toMin = (hm) => { if (!hm) return null; const [h, m] = String(hm).split(":").map(Number); return Number.isFinite(h) ? h * 60 + (Number.isFinite(m) ? m : 0) : null; };
// "09:30" -> "9:30"
export const shiftLabel = (hm) => { const t = toMin(hm); return t === null ? "" : `${Math.floor(t / 60) % 24}:${String(t % 60).padStart(2, "0")}`; };
// "0 hours 28 minutes"
const span = (m) => { const t = Math.round(m), h = Math.floor(t / 60), r = t % 60; return `${h} ${h === 1 ? "hour" : "hours"} ${r} ${r === 1 ? "minute" : "minutes"}`; };

export function shiftBarGeometry(day, minute, worked = 0) {
  const start = toMin(day?.shiftStart ?? "09:30"), end0 = toMin(day?.shiftEnd ?? "18:30");
  if (start === null || end0 === null) return null;
  const length = (end0 <= start || day?.crossesMidnight ? end0 + 1440 : end0) - start;
  if (!(length > 0)) return null;
  const at = (t) => { let d = (((t - start) % 1440) + 1440) % 1440; if (d > length + (1440 - length) / 2) d -= 1440; return d; };
  const frac = (d) => Math.round(Math.min(1, Math.max(0, d / length)) * 10000) / 10000;
  const cin = toMin(day?.checkIn), cout = toMin(day?.checkOut);
  const labels = { start: shiftLabel(day?.shiftStart ?? "09:30"), end: shiftLabel(day?.shiftEnd ?? "18:30") };
  const shift = `shift ${labels.start} to ${labels.end}`;
  if (cin === null) return { ...labels, state: "due", late: null, seg: null, cin: null, now: frac(at(minute)), sentence: `Not checked in yet; ${shift}` };
  const c = at(cin), late = c > 0 ? [0, frac(c)] : null;
  if (cout !== null) {
    let o = at(cout); if (o < c) o += 1440;
    return { ...labels, state: "out", late, seg: [frac(c), frac(o)], cin: frac(c), now: null, sentence: `${span(worked)} worked; ${shift}` };
  }
  let n = at(minute); if (n < c) n += 1440;
  return { ...labels, state: "in", late, seg: [frac(c), frac(n)], cin: frac(c), now: frac(n), sentence: `${span(worked)} worked; ${shift}` };
}