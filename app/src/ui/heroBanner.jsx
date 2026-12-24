// ui/heroBanner.jsx (Round B, 2026-12-24): the check-in banner's animation, v2 (it replaces RT4b's day arc, marker and roster dots).
//   aurora        three large soft colour fields behind the greeting: pre-blurred radial gradients (no filter), flowing slowly by transform
//                 and opacity (loops of 18, 22 and 26 s, out of phase). Their colours follow the office time: morning (5:00) warm gold and
//                 peach into the accent, daytime (11:00) the accent and its tints, evening (16:30) amber dusk, night (19:30) deep indigo-teal.
//                 One set per period; a change cross-fades over 2 s (opacity), checked once a minute. A dark scrim behind the words keeps the
//                 greeting at 4.5:1 in every period, light and dark.
//   hours ring    today's worked time against the shift: it draws in once over 900 ms (rt2-draw on stroke-dashoffset) and its number counts
//                 up once; while checked in it moves once a minute. Before a check-in: the warning amber at 0; after the check-out: the day's
//                 total, muted.
//   due           the Check in button breathes (scale 1 to 1.03 and a soft glow, 2.4 s)
//   check-in      once: a glint sweeps round the ring, a tick draws itself, one calm ripple spreads from the button (about 900 ms)
//   out           the aurora slows to a drift; the ring muted
// Transform and opacity only (and rt2-draw); paused while the tab is hidden (:root[data-tab-hidden]); nothing moves under reduced motion or
// the Motion setting off (the final state is drawn). Nothing takes room: the aurora is absolutely placed, the ring sits in the greeting row's
// right padding. design/roundb.css draws it.
import { useEffect, useRef, useState } from "react";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { motionOn } from "./motion.js";

const toMin = (hm) => { if (!hm) return null; const [h, m] = String(hm).split(":").map(Number); return Number.isFinite(h) ? h * 60 + (Number.isFinite(m) ? m : 0) : null; };
// "in" | "due" | "out", from the person's day under its rules (data/shift-days.js)
export function bannerState(day) {
  if (!day || ["no-data", "not-joined", "left"].includes(day.status)) return "out";
  if (day.checkIn && !day.checkOut) return "in";
  if (day.checkIn) return "out";
  return ["on-leave", "holiday", "weekend", "weekly-off", "on-site", "visit-planned"].includes(day.status) ? "out" : "due";
}
// the part of the day, by the office time (minutes after midnight)
export const PERIODS = ["morning", "day", "evening", "night"];
export const periodOf = (m) => (m >= 300 && m < 660 ? "morning" : m >= 660 && m < 990 ? "day" : m >= 990 && m < 1170 ? "evening" : "night");
// the shift's length and the minutes worked today (a night shift runs past midnight)
export function hoursOf(day, minutes = officeNow().minutes) {
  const start = toMin(day?.shiftStart ?? "09:30"), end0 = toMin(day?.shiftEnd ?? "18:30");
  const span = start === null || end0 === null ? 540 : (end0 <= start || day?.crossesMidnight ? end0 + 1440 : end0) - start;
  const total = Number.isFinite(day?.expected) && day.expected > 0 ? day.expected : span;
  const cin = toMin(day?.checkIn), cout = toMin(day?.checkOut);
  let worked = 0;
  if (cin !== null) {
    if (cout !== null) worked = Number.isFinite(day?.minutesWorked) ? day.minutesWorked : (cout - cin + 1440) % 1440;
    else worked = (minutes - cin + 1440) % 1440;
  }
  return { worked: Math.max(0, worked), total: Math.max(1, total) };
}
const hm = (m) => { const r = Math.round(m); return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`; };
const words = (m) => { const t = Math.round(m), h = Math.floor(t / 60), r = t % 60; return h ? `${h} h ${r} min` : `${r} min`; };

// the office minute, read again once a minute (on the minute)
export function useMinute() {
  const [m, setM] = useState(() => officeNow().minutes);
  useEffect(() => {
    let timer = 0;
    const tick = () => { setM(officeNow().minutes); timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
    timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => window.clearTimeout(timer);
  }, []);
  return m;
}

// the check-in moment: a new number each time the state turns "in" while the page is open (never on the first draw); `on` for about 900 ms
export function useCheckInMoment(state) {
  const prev = useRef(state);
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (state === "in" && prev.current !== "in") { setN((x) => x + 1); setOn(true); }
    prev.current = state;
  }, [state]);
  useEffect(() => {
    if (!on) return undefined;
    const t = window.setTimeout(() => setOn(false), 1000);
    return () => window.clearTimeout(t);
  }, [on, n]);
  return { n, on };
}

const FIELDS = [1, 2, 3];
export function HeroAurora({ period, state }) {
  return (
    <div className="hb-aurora" data-period={period} data-state={state} aria-hidden="true">
      {PERIODS.map((p) => (
        <div key={p} className={`hb-set hb-set--${p}${p === period ? " is-on" : ""}`} data-set={p}>
          {FIELDS.map((i) => <span key={i} className={`hb-field hb-field--${i}`} />)}
        </div>
      ))}
      <span className="hb-scrim" />
    </div>
  );
}

// the number counts up once, on the first draw (with motion on), then follows the minute
function useCountUp(value) {
  const [shown, setShown] = useState(() => (motionOn() ? 0 : value));
  const done = useRef(!motionOn());
  useEffect(() => {
    if (done.current) { setShown(value); return undefined; }
    done.current = true;
    const t0 = performance.now();
    let raf = 0;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 900), e = 1 - (1 - k) ** 3;
      setShown(value * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

export function HoursRing({ day, state, minute, moment }) {
  const { worked, total } = hoursOf(day, minute);
  const frac = Math.min(1, worked / total);
  const shown = useCountUp(worked);
  const dash = Math.round(frac * 24 * 1000) / 1000;
  return (
    <span className="hb-ring" data-state={state} data-worked={Math.round(worked)} data-total={total} data-frac={frac.toFixed(3)} role="img"
      aria-label={`Worked today: ${words(worked)} of ${words(total)}`}>
      <svg className="hb-ring__svg" viewBox="0 0 48 48" focusable="false" aria-hidden="true">
        <circle className="hb-ring__track" cx="24" cy="24" r="20" />
        {dash > 0 && <circle className="hb-ring__value" cx="24" cy="24" r="20" pathLength="24" strokeDasharray={`${dash} 100`} transform="rotate(-90 24 24)" />}
        {moment.on && (
          <g key={`m${moment.n}`} className="hb-ring__moment">
            <g className="hb-ring__glint-turn"><circle className="hb-ring__glint" cx="24" cy="24" r="20" pathLength="24" strokeDasharray="2.4 100" transform="rotate(-90 24 24)" /></g>
            <path className="hb-ring__tick" d="M16.5 24.5l5 5 10-11" pathLength="24" />
          </g>
        )}
      </svg>
      <span className="hb-ring__n" aria-hidden="true">{hm(shown)}</span>
    </span>
  );
}