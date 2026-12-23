// ui/heroArc.jsx (RT4b, 2026-12-23): the check-in banner's drawing, behind the hero's words (it replaces SD2/RT1's drifting mesh shapes).
//   the day arc     a thin arc across the banner is the working day, shift start at the left, shift end at the right; a glowing marker sits
//                   at the office time between them and moves once a minute (transform only)
//   roster dots     a faint grid of dots; a soft wave of light crosses it about every 6 s (opacity only)
//   the states      in   checked in: calm; the status dot ripples once, green, when the day turns checked in, then rests
//                   due  not checked in on a working day: the arc and the marker in the warning amber, the dots quiet
//                   out  checked out, or a day off: calm, muted, still
// Nothing here takes room: the drawing is absolutely placed inside the hero (no new height). The loops rest while the tab is hidden
// (:root[data-tab-hidden]) and nothing moves under reduced motion: the final state is drawn (design/rt4b.css).
import { useEffect, useRef, useState } from "react";
import { officeNow } from "../../../assets/js/data/shift-engine.js";

const toMin = (hm) => { const [h, m] = String(hm ?? "").split(":").map(Number); return Number.isFinite(h) ? h * 60 + (Number.isFinite(m) ? m : 0) : null; };
// "in" | "due" | "out", from the person's day under its rules (data/shift-days.js)
export function bannerState(day) {
  if (!day || ["no-data", "not-joined", "left"].includes(day.status)) return "out";
  if (day.checkIn && !day.checkOut) return "in";
  if (day.checkIn) return "out";
  return ["on-leave", "holiday", "weekend", "weekly-off", "on-site", "visit-planned"].includes(day.status) ? "out" : "due";
}
// where the office time stands in the shift, 0 (start) to 1 (end); a night shift runs past midnight
export function dayFraction(day, minutes = officeNow().minutes) {
  const start = toMin(day?.shiftStart ?? "09:30"), end0 = toMin(day?.shiftEnd ?? "18:30");
  if (start === null || end0 === null) return 0;
  const end = end0 <= start || day?.crossesMidnight ? end0 + 1440 : end0;
  const now = minutes < start && end > 1440 ? minutes + 1440 : minutes;
  return Math.max(0, Math.min(1, (now - start) / (end - start)));
}
// the arc, in a 100 x 100 box drawn to the banner's size: x runs straight across, y = 96 - 112 t (1 - t) (a quadratic through 50, 40)
const ARC = "M 2 96 Q 50 40 98 96";
const at = (t) => ({ x: 2 + 96 * t, y: 96 - 112 * t * (1 - t) });

// the office minute, read again once a minute (on the minute)
function useMinute() {
  const [m, setM] = useState(() => officeNow().minutes);
  useEffect(() => {
    let timer = 0;
    const tick = () => { setM(officeNow().minutes); timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
    timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => window.clearTimeout(timer);
  }, []);
  return m;
}

// the status dot's one ripple: a new key each time the state turns "in" while the page is open (never on the first draw)
export function useCheckInRipple(state) {
  const prev = useRef(state);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (state === "in" && prev.current !== "in") setN((x) => x + 1);
    prev.current = state;
  }, [state]);
  return n;
}

const STRIPS = 12;   // the dot grid in strips 144 px wide (12 cover the widest banner), each lit in turn by the wave

export default function HeroArc({ day, state }) {
  const minute = useMinute();
  const t = dayFraction(day, minute), p = at(t);
  return (
    <div className="b4-deco" data-state={state} aria-hidden="true">
      <div className="b4-dots">{Array.from({ length: STRIPS }, (_, i) => <span key={i} className="b4-dots__strip" style={{ "--i": i, "--n": STRIPS }} />)}</div>
      <svg className="b4-arc" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
        <path className="b4-arc__track" d={ARC} />
      </svg>
      <span className="b4-mark-x" style={{ transform: `translateX(${p.x}%)` }} data-t={t.toFixed(3)}>
        <span className="b4-mark-y" style={{ transform: `translateY(${p.y}%)` }}><span className="b4-mark" /></span>
      </span>
    </div>
  );
}